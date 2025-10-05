if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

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
        organizationUuid
      }
      if (type != "all" && employeeUuid) {
        whereClause.employeeUuid = employeeUuid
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

  static async getOne(input, organizationUuid, type, uuid, employeeUuid) {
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

      return {
        success: true,
        data: regulation
      };

    } catch (error) {
      throw error;
    }
  }

  static async update(input, organizationUuid, uuid) {
    const transaction = await EmployeeRegilastion.sequelize.transaction();
    try {
      const { status } = input;
      const regulation = await EmployeeRegilastion.findOne({
        where: { 
          uuid,
          organizationUuid 
        },
        transaction
      });

      if (!regulation) {
        throw new Throw(404, "Employee regulation not found");
      }

      await regulation.update({
        status,
      }, { transaction });

      await transaction.commit();
      return "Employee regulation updated successfully";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceRegulation;