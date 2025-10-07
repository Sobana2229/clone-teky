if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const { Op } = require("sequelize");
const { Throw, List } = require('../../helper/response');
const { EmployeeRegilastion, EmployeeRegilastionDetail, Employee } = require('../database/models');
const { v4: uuidv4 } = require('uuid');
const dayjs = require('dayjs');

class ServiceRegulation {
  static async create(input, organizationUuid, type, uuid, employeeUuid) {
    const transaction = await EmployeeRegilastion.sequelize.transaction();
    try {
      const { dateFrom, dateTo, reason, details } = input;
      const employee = await Employee.findOne({
        where: { uuid: uuid ? uuid : employeeUuid, organizationUuid },
        transaction
      });

      if (!employee) {
        throw new Throw(404, "Employee not found");
      }

      const regulationUuid = uuidv4();
      await EmployeeRegilastion.create({
        uuid: regulationUuid,
        organizationUuid,
        employeeUuid: uuid ? uuid : employeeUuid,
        dateFrom: dayjs(dateFrom).toDate(),
        dateTo: dayjs(dateTo).toDate(),
        reason,
        status: 'pending'
      }, { transaction });

      const regulationDetails = [];
      if (details && details.length > 0) {
        for (const detail of details) {
          const detailRecord = await EmployeeRegilastionDetail.create({
            uuid: uuidv4(),
            organizationUuid,
            employeeRegilastionUuid: regulationUuid,
            date: dayjs(detail.date).toDate(),
            loggedCheckIn: detail.loggedCheckIn ? dayjs(detail.loggedCheckIn).format('HH:mm:ss') : null,
            loggedCheckOut: detail.loggedCheckOut ? dayjs(detail.loggedCheckOut).format('HH:mm:ss') : null,
            actualCheckIn: dayjs(detail.actualCheckIn).format('HH:mm:ss'),
            actualCheckOut: dayjs(detail.actualCheckOut).format('HH:mm:ss')
          }, { transaction });
          
          regulationDetails.push(detailRecord);
        }
      }

      await transaction.commit();
      return "request submitted successfully";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async get(organizationUuid, pagination, type, employeeUuid = null) {
    try {
      const { page, limit, offset } = pagination
      const whereClause = {
        organizationUuid,
      }
      if (type != "all" && employeeUuid) {
        whereClause.employeeUuid = employeeUuid
      }
      if (type === "all") {
        whereClause.status = { [Op.ne]: "canceled" };
      }
      const totalData = await EmployeeRegilastion.count({
        where: whereClause
      })
      const totalPage = Math.ceil(limit ? totalData / limit : 1)
      const data = await EmployeeRegilastion.findAll({
        where: whereClause,
        include: [
          {
            model: EmployeeRegilastionDetail,
          },
        ],
        order: [['createdAt', 'DESC']],
        offset,
        limit
      })
      return new List(data)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build()
    } catch (error) {
      throw error;
    }
  }

  static async getOne(input, organizationUuid, uuid, employeeUuid) {
    try {
      const regulation = await EmployeeRegilastion.findOne({
        where: { 
          uuid,
          organizationUuid 
        },
        include: [
          {
            model: Employee,
          },
          {
            model: EmployeeRegilastionDetail,
          }
        ]
      });

      if (!regulation) {
        throw new Throw(404, "Employee regulation not found");
      }

      return regulation;
    } catch (error) {
      throw error;
    }
  }

  static async update(input, organizationUuid, uuid, type, employeeUuid) {
    const transaction = await EmployeeRegilastion.sequelize.transaction();
    try {
        // Find the regulation record
        const regulation = await EmployeeRegilastion.findOne({
            where: { 
                uuid,
                organizationUuid 
            },
            include: [{
                model: EmployeeRegilastionDetail,
                as: 'EmployeeRegilastionDetails'
            }],
            transaction
        });

        if (!regulation) {
            throw new Throw(404, "Employee regulation not found");
        }
        if (input.status && !input.dateFrom && !input.dateTo && !input.reason) {   
            await regulation.update({
                status: input.status,
            }, { transaction });

            await transaction.commit();
            return "Employee regulation status updated successfully";
        } else {
            const { dateFrom, dateTo, reason, details } = input;
            if (!dateFrom || !dateTo || !reason) {
                throw new Throw(400, "dateFrom, dateTo, and reason are required for regulation update");
            }
            const employee = await Employee.findOne({
                where: { 
                    uuid: employeeUuid || regulation.employeeUuid, 
                    organizationUuid 
                },
                transaction
            });

            if (!employee) {
                throw new Throw(404, "Employee not found");
            }
            await regulation.update({
                dateFrom: dayjs(dateFrom).toDate(),
                dateTo: dayjs(dateTo).toDate(),
                reason: reason,
                status: 'pending'
            }, { transaction });

            if (details && details.length > 0) {
                await EmployeeRegilastionDetail.destroy({
                    where: {
                        employeeRegilastionUuid: uuid,
                        organizationUuid: organizationUuid
                    },
                    transaction
                });

                const newDetails = [];
                for (const detail of details) {
                    if (!detail.date) {
                        throw new Throw(400, "Date is required for each regulation detail");
                    }

                    if (!detail.actualCheckIn || !detail.actualCheckOut) {
                        throw new Throw(400, "actualCheckIn and actualCheckOut are required for each regulation detail");
                    }

                    try {
                        const detailRecord = await EmployeeRegilastionDetail.create({
                            uuid: uuidv4(),
                            organizationUuid,
                            employeeRegilastionUuid: uuid,
                            date: dayjs(detail.date).toDate(),
                            loggedCheckIn: detail.loggedCheckIn ? dayjs(detail.loggedCheckIn).format('HH:mm:ss') : null,
                            loggedCheckOut: detail.loggedCheckOut ? dayjs(detail.loggedCheckOut).format('HH:mm:ss') : null,
                            actualCheckIn: dayjs(detail.actualCheckIn).format('HH:mm:ss'),
                            actualCheckOut: dayjs(detail.actualCheckOut).format('HH:mm:ss')
                        }, { transaction });
                        
                        newDetails.push(detailRecord);
                    } catch (detailError) {
                        throw new Throw(400, `Invalid date/time format in regulation detail: ${detailError.message}`);
                    }
                }
            }
            await transaction.commit();
            return "Employee regulation updated successfully";
        }
        
    } catch (error) {
        await transaction.rollback();
        if (error instanceof Throw) {
            throw error;
        }
        
        if (error.name === 'SequelizeValidationError') {
            throw new Throw(400, `Validation error: ${error.errors.map(e => e.message).join(', ')}`);
        }
        
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            throw new Throw(400, "Invalid foreign key reference in regulation data");
        }
        
        if (error.name === 'SequelizeDatabaseError') {
            throw new Throw(500, `Database error: ${error.message}`);
        }
        
        throw new Throw(500, `Failed to update employee regulation: ${error.message}`);
    }
  }
}

module.exports = ServiceRegulation;