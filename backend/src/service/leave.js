if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const { Op } = require("sequelize");
const { Throw, List } = require('../../helper/response');
const { EmployeeRegilastion, EmployeeRegilastionDetail, Employee, LeaveTypes, LeaveEmployee, LeaveTypeHoliday, PaySchedule  } = require('../database/models');
const { v4: uuidv4 } = require('uuid');
const dayjs = require('dayjs');
const MiddlewareAuth = require('../middlewares/auth');

class ServiceLeave {
  static async create(input, organizationUuid, type, uuid, employeeUuid, auth) {
    const transaction = await LeaveEmployee.sequelize.transaction();
    try {
      const { dateFrom, dateTo, reason, leaveUuid } = input;
      if (!dateFrom || !dateTo || !reason || !leaveUuid) {
        throw new Throw()
          .customCode(400)
          .customMessage("dateFrom, dateTo, reason, and leaveUuid are required")
          .build();
      }
      
      if (dateTo < dateFrom) {
        throw new Throw()
          .customCode(400)
          .customMessage("End date must be after or equal to start date")
          .build();
      }
      
      const startDateObj = new Date(dateFrom);
      const endDateObj = new Date(dateTo);
      const timeDifference = endDateObj.getTime() - startDateObj.getTime();
      const dayCount = Math.floor(timeDifference / (1000 * 3600 * 24)) + 1;
      
      const targetUuid = uuid ? uuid : employeeUuid;
      
      const employee = await Employee.findOne({
        where: { uuid: targetUuid, organizationUuid },
        transaction
      });
      
      if (!employee) {
        throw new Throw()
          .customCode(404)
          .customMessage("Employee not found")
          .build();
      }
      
      const leaveType = await LeaveTypes.findOne({
        where: { uuid: leaveUuid },
        transaction
      });
      
      if (!leaveType) {
        throw new Throw()
          .customCode(404)
          .customMessage("Leave type not found")
          .build();
      }

      const paySchedule = await PaySchedule.findOne({
        where: { organizationUuid },
        transaction
      });

      if (!paySchedule || !paySchedule.workDays) {
        throw new Throw()
          .customCode(404)
          .customMessage("Organization working days not configured")
          .build();
      }

      const allDays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
      const workingDays = paySchedule.workDays;
      const weekendDays = allDays.filter(day => !workingDays.includes(day));
      const dayMapping = {
        "SUN": 0, "MON": 1, "TUE": 2, "WED": 3, 
        "THU": 4, "FRI": 5, "SAT": 6
      };
      const weekendNumbers = weekendDays.map(day => dayMapping[day]);
      const weekendConflicts = [];
      
      let currentDate = new Date(startDateObj);
      while (currentDate <= endDateObj) {
        const dayOfWeek = currentDate.getDay();
        const dateString = currentDate.toISOString().split('T')[0];
        if (weekendNumbers.includes(dayOfWeek)) {
          const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === dayOfWeek);
          weekendConflicts.push({
            date: dateString,
            day: dayName
          });
        }
        currentDate.setDate(currentDate.getDate() + 1);
        if (currentDate - startDateObj > 100 * 24 * 60 * 60 * 1000) break;
      }

      if (weekendConflicts?.length > 0) {
        const conflictMessages = weekendConflicts.map(conflict => 
          `${conflict.date} (${conflict.day})`
        ).join(', ');
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot request leave on weekends: ${conflictMessages}. Working days are: ${workingDays.join(', ')}`)
          .build();
      }
      
      // ✅ Check if any month in dateFrom-dateTo range has existing payrun
      const { checkPayrunForMonth } = require('../../helper/globalHalper');
      const dateFromObj = dayjs(dateFrom);
      const dateToObj = dayjs(dateTo);
      
      // Check all months in the range
      let checkMonth = dateFromObj.startOf('month');
      const endMonth = dateToObj.endOf('month');
      
      // Use isBefore with add(1, 'month') to avoid needing isSameOrBefore plugin
      while (checkMonth.isBefore(endMonth, 'month') || checkMonth.isSame(endMonth, 'month')) {
        const payrunCheck = await checkPayrunForMonth(organizationUuid, checkMonth.toDate(), transaction);
        
        if (payrunCheck.hasPayrun) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Cannot create leave request for ${payrunCheck.periodMonth}. Payrun already exists with status: ${payrunCheck.payrunStatus}`)
            .build();
        }
        
        checkMonth = checkMonth.add(1, 'month');
      }
      
      const { Op } = LeaveEmployee.sequelize.Sequelize;
      const existingHoliday = await LeaveTypeHoliday.findOne({
        where: {
          organizationUuid,
          isActive: true,
          [Op.or]: [
            {
              startDate: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              endDate: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              [Op.and]: [
                { startDate: { [Op.lte]: startDateObj } },
                { endDate: { [Op.gte]: endDateObj } }
              ]
            }
          ]
        },
        transaction,
      });

      if (existingHoliday) {
        const holidayStartString = new Date(existingHoliday.startDate).toISOString().split('T')[0];
        const holidayEndString = new Date(existingHoliday.endDate).toISOString().split('T')[0];
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot request leave on holiday: ${existingHoliday.name} (${holidayStartString} to ${holidayEndString})`)
          .build();
      }

      const existingRegulation = await EmployeeRegilastion.findOne({
        where: {
          organizationUuid,
          employeeUuid: targetUuid,
          status: {
            [Op.in]: ['pending', 'approved', 'draft']
          },
          [Op.or]: [
            {
              dateFrom: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              dateTo: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              [Op.and]: [
                { dateFrom: { [Op.lte]: startDateObj } },
                { dateTo: { [Op.gte]: endDateObj } }
              ]
            }
          ]
        },
        transaction,
      });

      if (existingRegulation) {
        const regFromString = new Date(existingRegulation.dateFrom).toISOString().split('T')[0];
        const regToString = new Date(existingRegulation.dateTo).toISOString().split('T')[0];
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Leave request conflicts with employee regulation from ${regFromString} to ${regToString}`)
          .build();
      }

      const existingLeave = await LeaveEmployee.findOne({
        where: {
          organizationUuid,
          employeeUuid: targetUuid,
          status: {
            [Op.in]: ['pending', 'approved', 'draft']
          },
          [Op.or]: [
            {
              dateFrom: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              dateTo: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              [Op.and]: [
                { dateFrom: { [Op.lte]: startDateObj } },
                { dateTo: { [Op.gte]: endDateObj } }
              ]
            }
          ]
        },
        transaction,
      });

      if (existingLeave) {
        const leaveFromString = new Date(existingLeave.dateFrom).toISOString().split('T')[0];
        const leaveToString = new Date(existingLeave.dateTo).toISOString().split('T')[0];
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Leave request conflicts with existing ${existingLeave.status} leave from ${leaveFromString} to ${leaveToString}`)
          .build();
      }

      const approvedLeaves = await LeaveEmployee.findAll({
        where: { 
          organizationUuid,
          employeeUuid: targetUuid,
          leaveUuid,
          status: 'approved'
        },
        transaction,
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
          .customMessage(`Not enough leave days. You need ${dayCount} days but only have ${available} days available (Total: ${totalDays}, Used: ${usedDays})`)
          .build();
      }

      const hasPermission = await MiddlewareAuth.checkPermission(
        auth.roleUuid,
        'Leave',
        'Create'
      )
      
      if(!hasPermission) {
        throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to create leave request`)
          .build();
      }

      await LeaveEmployee.create({
        uuid: uuidv4(),
        organizationUuid,
        employeeUuid: input?.employeeUuid || targetUuid,
        leaveUuid,
        dayCount,
        status: 'pending',
        dateFrom: dateFrom,
        dateTo: dateTo,
        reason
      }, { 
        transaction,
      });

      await transaction.commit();
      return "Leave request created successfully";
    } catch (error) {
      await transaction.rollback();
      if (error instanceof Throw) {
        throw error;
      }
      
      if (error.name === 'SequelizeValidationError') {
        throw new Throw()
          .customCode(400)
          .customMessage(`Validation error: ${error.errors.map(e => e.message).join(', ')}`)
          .build();
      }
      
      if (error.name === 'SequelizeForeignKeyConstraintError') {
        throw new Throw()
          .customCode(400)
          .customMessage("Invalid foreign key reference in leave data")
          .build();
      }
      
      if (error.name === 'SequelizeDatabaseError') {
        throw new Throw()
          .customCode(500)
          .customMessage(`Database error: ${error.message}`)
          .build();
      }
      
      throw new Throw()
        .customCode(500)
        .customMessage(`Failed to create leave request: ${error.message}`)
        .build();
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

  static async update(input, organizationUuid, uuid, type, employeeUuid, auth) {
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

      if (input.status && !input.dateFrom && !input.dateTo && !input.reason && !input.leaveUuid) {   
        if (input.status === "canceled") {
          await leaveRecord.update({
            status: input.status,
          }, { 
            transaction,
          });
        } else {
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid,
            'Leave Requests',
            'Approve'
          );
          
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to Apporve leave`)
              .build();
          }
          
          await leaveRecord.update({
            status: input.status,
          }, { 
            transaction,
          });
        }

        await transaction.commit();
        return "Leave request status updated successfully";
      }

      const { dateFrom, dateTo, reason, leaveUuid } = input;
      
      if (!dateFrom || !dateTo || !reason) {
        throw new Throw()
          .customCode(400)
          .customMessage("dateFrom, dateTo, and reason are required for leave update")
          .build();
      }

      if (dateTo < dateFrom) {
        throw new Throw()
          .customCode(400)
          .customMessage("End date must be after or equal to start date")
          .build();
      }

      const startDateObj = new Date(dateFrom);
      const endDateObj = new Date(dateTo);
      const timeDifference = endDateObj.getTime() - startDateObj.getTime();
      const dayCount = Math.floor(timeDifference / (1000 * 3600 * 24)) + 1;

      if (dayCount <= 0) {
        throw new Throw()
          .customCode(400)
          .customMessage("Invalid date range")
          .build();
      }
      
      const targetEmployeeUuid = employeeUuid || leaveRecord.employeeUuid;
      
      const employee = await Employee.findOne({
        where: { 
          uuid: targetEmployeeUuid, 
          organizationUuid 
        },
        transaction
      });

      if (!employee) {
        throw new Throw()
          .customCode(404)
          .customMessage("Employee not found")
          .build();
      }

      const targetLeaveUuid = leaveUuid || leaveRecord.leaveUuid;
      const leaveType = await LeaveTypes.findOne({
        where: { uuid: targetLeaveUuid },
        transaction
      });
      
      if (!leaveType) {
        throw new Throw()
          .customCode(404)
          .customMessage("Leave type not found")
          .build();
      }

      const paySchedule = await PaySchedule.findOne({
        where: { organizationUuid },
        transaction
      });

      if (!paySchedule || !paySchedule.workDays) {
        throw new Throw()
          .customCode(404)
          .customMessage("Organization working days not configured")
          .build();
      }

      const allDays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
      const workingDays = paySchedule.workDays;
      const weekendDays = allDays.filter(day => !workingDays.includes(day));
      const dayMapping = {
        "SUN": 0, "MON": 1, "TUE": 2, "WED": 3, 
        "THU": 4, "FRI": 5, "SAT": 6
      };
      const weekendNumbers = weekendDays.map(day => dayMapping[day]);

      const weekendConflicts = [];
      let currentDate = new Date(startDateObj);

      while (currentDate <= endDateObj) {
        const dayOfWeek = currentDate.getDay();
        const dateString = currentDate.toISOString().split('T')[0];
        if (weekendNumbers.includes(dayOfWeek)) {
          const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === dayOfWeek);
          weekendConflicts.push({
            date: dateString,
            day: dayName
          });
        }
        
        currentDate.setDate(currentDate.getDate() + 1);
        
        if (currentDate - startDateObj > 100 * 24 * 60 * 60 * 1000) break;
      }

      if (weekendConflicts?.length > 0) {
        const conflictMessages = weekendConflicts.map(conflict => 
          `${conflict.date} (${conflict.day})`
        ).join(', ');
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot update leave request on weekends: ${conflictMessages}. Working days are: ${workingDays.join(', ')}`)
          .build();
      }

      const { Op } = LeaveEmployee.sequelize.Sequelize;
      const existingHoliday = await LeaveTypeHoliday.findOne({
        where: {
          organizationUuid,
          isActive: true,
          [Op.or]: [
            {
              startDate: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              endDate: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              [Op.and]: [
                { startDate: { [Op.lte]: startDateObj } },
                { endDate: { [Op.gte]: endDateObj } }
              ]
            }
          ]
        },
        transaction,
      });

      if (existingHoliday) {
        const holidayStartString = new Date(existingHoliday.startDate).toISOString().split('T')[0];
        const holidayEndString = new Date(existingHoliday.endDate).toISOString().split('T')[0];
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot update leave request on holiday: ${existingHoliday.name} (${holidayStartString} to ${holidayEndString})`)
          .build();
      }

      const existingRegulation = await EmployeeRegilastion.findOne({
        where: {
          organizationUuid,
          employeeUuid: targetEmployeeUuid,
          status: {
            [Op.in]: ['pending', 'approved', 'draft']
          },
          [Op.or]: [
            {
              dateFrom: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              dateTo: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              [Op.and]: [
                { dateFrom: { [Op.lte]: startDateObj } },
                { dateTo: { [Op.gte]: endDateObj } }
              ]
            }
          ]
        },
        transaction,
      });

      if (existingRegulation) {
        const regFromString = new Date(existingRegulation.dateFrom).toISOString().split('T')[0];
        const regToString = new Date(existingRegulation.dateTo).toISOString().split('T')[0];
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Leave request conflicts with employee regulation from ${regFromString} to ${regToString}`)
          .build();
      }

      const existingLeave = await LeaveEmployee.findOne({
        where: {
          organizationUuid,
          employeeUuid: targetEmployeeUuid,
          uuid: {
            [Op.ne]: uuid
          },
          status: {
            [Op.in]: ['pending', 'approved', 'draft']
          },
          [Op.or]: [
            {
              dateFrom: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              dateTo: { [Op.between]: [startDateObj, endDateObj] }
            },
            {
              [Op.and]: [
                { dateFrom: { [Op.lte]: startDateObj } },
                { dateTo: { [Op.gte]: endDateObj } }
              ]
            }
          ]
        },
        transaction,
      });

      if (existingLeave) {
        const leaveFromString = new Date(existingLeave.dateFrom).toISOString().split('T')[0];
        const leaveToString = new Date(existingLeave.dateTo).toISOString().split('T')[0];
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Leave request conflicts with existing ${existingLeave.status} leave from ${leaveFromString} to ${leaveToString}`)
          .build();
      }

      const existingLeaves = await LeaveEmployee.findAll({
        where: { 
          organizationUuid,
          employeeUuid: targetEmployeeUuid,
          leaveUuid: targetLeaveUuid,
          status: 'approved',
          uuid: { 
            [Op.ne]: uuid
          }
        },
        transaction,
      });

      let usedDays = 0;
      for (let leave of existingLeaves) {
        usedDays += leave.dayCount || 0;
      }

      const totalDays = leaveType.leaveDays || 0;
      const available = totalDays - usedDays;
      
      if (dayCount > available) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Not enough leave days. You need ${dayCount} days but only have ${available} days available (Total: ${totalDays}, Used: ${usedDays})`)
          .build();
      }

      const hasPermission = await MiddlewareAuth.checkPermission(
        auth.roleUuid,
        'Leave',
        'Edit'
      );
      
      if (!hasPermission) {
        throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to edit leave request`)
          .build();
      }

      await leaveRecord.update({
        dateFrom: dateFrom,
        dateTo: dateTo,
        dayCount: dayCount,
        reason: reason,
        leaveUuid: targetLeaveUuid,
        status: 'pending'
      }, { 
        transaction,
      });

      await transaction.commit();
      return "Leave request updated successfully";

    } catch (error) {
      await transaction.rollback();      
      if (error instanceof Throw) {
        throw error;
      }
      
      if (error.name === 'SequelizeValidationError') {
        throw new Throw()
          .customCode(400)
          .customMessage(`Validation error: ${error.errors.map(e => e.message).join(', ')}`)
          .build();
      }
      
      if (error.name === 'SequelizeForeignKeyConstraintError') {
        throw new Throw()
          .customCode(400)
          .customMessage("Invalid foreign key reference in leave data")
          .build();
      }
      
      if (error.name === 'SequelizeDatabaseError') {
        throw new Throw()
          .customCode(500)
          .customMessage(`Database error: ${error.message}`)
          .build();
      }
      
      if (error.name === 'SequelizeUniqueConstraintError') {
        throw new Throw()
          .customCode(400)
          .customMessage(`Duplicate entry: ${error.errors.map(e => e.message).join(', ')}`)
          .build();
      }
      
      throw new Throw()
        .customCode(500)
        .customMessage(`Failed to update leave request: ${error.message}`)
        .build();
    }
  }
}

module.exports = ServiceLeave;