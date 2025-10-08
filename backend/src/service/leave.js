if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const { Op } = require("sequelize");
const { Throw, List } = require('../../helper/response');
const { EmployeeRegilastion, EmployeeRegilastionDetail, Employee, LeaveTypes, LeaveEmployee } = require('../database/models');
const { v4: uuidv4 } = require('uuid');
const dayjs = require('dayjs');

class ServiceLeave {
  static async create(input, organizationUuid, type, uuid, employeeUuid) {
    const transaction = await EmployeeRegilastion.sequelize.transaction();
    try {
      const { dateFrom, dateTo, reason, leaveUuid } = input;
      const startDate = dayjs(dateFrom);
      const endDate = dayjs(dateTo);
      const dayCount = endDate.diff(startDate, 'day') + 1;
      await LeaveEmployee.create({
        uuid: uuid,
        organizationUuid,
        employeeUuid,
        leaveUuid,
        dayCount,
        status: 'pending',
        dateFrom: startDate.format('YYYY-MM-DD'),
        dateTo: endDate.format('YYYY-MM-DD'),
        reason
      }, { transaction });
      await transaction.commit();
      return "Success raise leave";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async get(organizationUuid, type, employeeUuid = null) {
    try {
      const dataLeaveOrg = await LeaveTypes.findAll({
        where: { organizationUuid },
        attributes: ['leaveName', 'leaveDays', 'uuid'],
      });

      const result = dataLeaveOrg.map(el => ({
        uuid: el.uuid,
        leaveName: el.leaveName,
        leaveDays: el.leaveDays,
      }));      

      return result;
    } catch (error) {
      throw error;
    }
  }

  static async getList(organizationUuid, pagination, employeeUuid = null, type) {
    try {
      const { limit, page, offset } = pagination;
      const whereConditions = { organizationUuid };
      if (type && type !== "all") {
        whereConditions.employeeUuid = employeeUuid;
      }else{
        whereConditions.status = { [Op.ne]: 'canceled' };
      }
      const options = {
        where: whereConditions,
        order: [['createdAt', 'DESC']],
        include: [{ model: LeaveTypes }],
        offset,
        limit
      };
      const totalData = await LeaveEmployee.count({ where: whereConditions });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      const dataLeaveOrg = await LeaveEmployee.findAll(options);
      return new List(dataLeaveOrg)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      throw error;
    }
  }

  static async getOne(input, organizationUuid, uuid, userLogin) {
    try {
      console.log(uuid, ">>>");
      console.log(userLogin, ">???");
      // const countLeaveUser = await 
       
      
    } catch (error) {
      throw error;
    }
  }

  static async update(input, organizationUuid, uuid, type, employeeUuid) {
    const transaction = await LeaveEmployee.sequelize.transaction();
    try {
      const leaveRecord = await LeaveEmployee.findOne({
        where: { 
          uuid,
          organizationUuid 
        },
        transaction
      });

      if (!leaveRecord) {
        throw new Throw(404, "Leave request not found");
      }

      // If only updating status (approval/rejection)
      if (input.status && !input.dateFrom && !input.dateTo && !input.reason) {   
        await leaveRecord.update({
          status: input.status,
        }, { transaction });

        await transaction.commit();
        return "Leave request status updated successfully";
      } else {
        // Full update of leave request
        const { dateFrom, dateTo, reason, leaveUuid } = input;
        
        if (!dateFrom || !dateTo || !reason) {
          throw new Throw(400, "dateFrom, dateTo, and reason are required for leave update");
        }

        // Verify employee exists
        const employee = await Employee.findOne({
          where: { 
            uuid: employeeUuid || leaveRecord.employeeUuid, 
            organizationUuid 
          },
          transaction
        });

        if (!employee) {
          throw new Throw(404, "Employee not found");
        }

        // Calculate new dayCount using dayjs
        const startDate = dayjs(dateFrom);
        const endDate = dayjs(dateTo);
        const dayCount = endDate.diff(startDate, 'day') + 1; // +1 to include both dates

        // Validate dates
        if (dayCount <= 0) {
          throw new Throw(400, "End date must be after start date");
        }

        // Update leave record
        await leaveRecord.update({
          dateFrom: startDate.format('YYYY-MM-DD'),
          dateTo: endDate.format('YYYY-MM-DD'),
          dayCount: dayCount,
          reason: reason,
          leaveUuid: leaveUuid || leaveRecord.leaveUuid, // Keep existing if not provided
          status: 'pending' // Reset status to pending when updated
        }, { transaction });

        await transaction.commit();
        return "Leave request updated successfully";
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
        throw new Throw(400, "Invalid foreign key reference in leave data");
      }
      
      if (error.name === 'SequelizeDatabaseError') {
        throw new Throw(500, `Database error: ${error.message}`);
      }
      
      throw new Throw(500, `Failed to update leave request: ${error.message}`);
    }
  }

}

module.exports = ServiceLeave;