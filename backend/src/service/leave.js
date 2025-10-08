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
      if (dayCount <= 0) {
        throw new Throw()
          .customCode(400)
          .customMessage("End date must be after start date")
          .build();
      }
      const leaveType = await LeaveTypes.findByPk(leaveUuid);
      if (!leaveType) {
        throw new Throw()
          .customCode(404)
          .customMessage("Leave type not found")
          .build();
      }
      const approvedLeaves = await LeaveEmployee.findAll({
        where: { 
          organizationUuid,
          employeeUuid,
          leaveUuid,
          status: 'approved'
        }
      });
      let usedDays = 0;
      for (let leave of approvedLeaves) {
        usedDays += leave.dayCount || 0;
      }
      const totalDays = leaveType.leaveDays || 0;
      const available = totalDays - usedDays;
      
      if (dayCount > available) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Not enough leave days. You need ${dayCount} days but only have ${available} days available`)
          .build();
      }
      await LeaveEmployee.create({
        uuid: uuid,
        organizationUuid,
        employeeUuid,
        leaveUuid,
        dayCount,
        status: 'pending',
        dateFrom: dateFrom,
        dateTo: dateTo,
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

  static async getOne(input, organizationUuid, uuid, userLogin, type, tempUuid) {
    try {
      if(type == "get-one"){
        const dataLeave = await LeaveEmployee.findByPk(uuid);
        return dataLeave;
      }else {
        const dataLeave = await LeaveTypes.findByPk(uuid);
        const dataLeaveEmployee = await LeaveEmployee.findAll({
          where: { 
            organizationUuid,
            employeeUuid: tempUuid ? tempUuid : userLogin,
            leaveUuid: uuid,
            status: 'approved'
          },
        });
        const totalUsedDays = dataLeaveEmployee.reduce((sum, leave) => {
          return sum + (leave.dayCount || 0);
        }, 0);
        const allocatedDays = dataLeave.leaveDays || 0;
        const remainingBalance = allocatedDays - totalUsedDays;
        if (remainingBalance <= 0) {
          throw new Throw(400, `Insufficient leave balance. You have exhausted all ${allocatedDays} allocated days for ${dataLeave.leaveName}.`);
        }
        return {
          leaveType: {
            uuid: dataLeave.uuid,
            leaveName: dataLeave.leaveName,
            code: dataLeave.code,
            selectType: dataLeave.selectType,
            description: dataLeave.description,
            leaveAllocation: dataLeave.leaveAllocation,
            allocatedDays: allocatedDays,
            allowNegativeBalance: dataLeave.allowNegativeBalance
          },
          balance: {
            allocatedDays: allocatedDays,
            usedDays: totalUsedDays,
            remainingDays: remainingBalance,
            usagePercentage: Math.round((totalUsedDays / allocatedDays) * 100)
          },
        };
      }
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
        throw new Throw()
          .customCode(404)
          .customMessage("Leave request not found")
          .build();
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
          throw new Throw()
            .customCode(400)
            .customMessage("dateFrom, dateTo, and reason are required for leave update")
            .build();
        }

        // Calculate new dayCount using dayjs
        const startDate = dayjs(dateFrom);
        const endDate = dayjs(dateTo);
        const dayCount = endDate.diff(startDate, 'day') + 1;

        // Validate dates
        if (dayCount <= 0) {
          throw new Throw()
            .customCode(400)
            .customMessage("End date must be after start date")
            .build();
        }

        // Get leave type details
        const targetLeaveUuid = leaveUuid || leaveRecord.leaveUuid;
        const leaveType = await LeaveTypes.findByPk(targetLeaveUuid);
        if (!leaveType) {
          throw new Throw()
            .customCode(404)
            .customMessage("Leave type not found")
            .build();
        }

        // Simple balance validation - exclude current record
        const existingLeaves = await LeaveEmployee.findAll({
          where: { 
            organizationUuid,
            employeeUuid: employeeUuid || leaveRecord.employeeUuid,
            leaveUuid: targetLeaveUuid,
            status: 'approved', // Only approved leaves
            uuid: { [Op.ne]: uuid } // Exclude current record
          }
        });

        // Simple sum
        let usedDays = 0;
        for (let leave of existingLeaves) {
          usedDays += leave.dayCount || 0;
        }

        // Simple balance check
        const totalDays = leaveType.leaveDays || 0;
        const available = totalDays - usedDays;
        
        if (dayCount > available) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Not enough leave days. You need ${dayCount} days but only have ${available} days available`)
            .build();
        }

        // Update leave record
        await leaveRecord.update({
          dateFrom: dateFrom,
          dateTo: dateTo,
          dayCount: dayCount,
          reason: reason,
          leaveUuid: targetLeaveUuid,
          status: 'pending' // Reset status to pending when updated
        }, { transaction });

        await transaction.commit();
        return 'Leave request updated successfully';
      }
      
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceLeave;