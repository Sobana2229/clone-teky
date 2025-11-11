if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const { Op } = require("sequelize");
const { Throw, List } = require('../../helper/response');
const { EmployeeRegilastion, EmployeeRegilastionDetail, Employee, LeaveTypeHoliday, LeaveEmployee, PaySchedule,AttendanceEmployee } = require('../database/models');
const { v4: uuidv4 } = require('uuid');
const dayjs = require('dayjs');
const MiddlewareAuth = require('../middlewares/auth');

class ServiceRegulation {
  static async create(input, organizationUuid, type, uuid, employeeUuid) {
    const transaction = await EmployeeRegilastion.sequelize.transaction();
    try {
      const { dateFrom, dateTo, reason, details } = input;
      if (!dateFrom || !dateTo) {
        throw new Throw()
          .customCode(400)
          .customMessage("dateFrom and dateTo are required")
          .build();
      }
      
      // Simple date comparison using strings (YYYY-MM-DD format)
      if (dateTo < dateFrom) {
        throw new Throw()
          .customCode(400)
          .customMessage("End date must be after or equal to start date")
          .build();
      }

      // ✅ NEW: Check for future dates
      const today = dayjs().startOf('day').format('YYYY-MM-DD');
      const dateFromFormatted = dayjs(dateFrom).format('YYYY-MM-DD');
      const dateToFormatted = dayjs(dateTo).format('YYYY-MM-DD');
      
      if (dateFromFormatted > today) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot create regulation for future dates. Start date ${dateFromFormatted} is after today ${today}`)
          .build();
      }
      
      if (dateToFormatted > today) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot create regulation for future dates. End date ${dateToFormatted} is after today ${today}`)
          .build();
      }

      // Find employee
      const targetEmployeeUuid = uuid ? uuid : employeeUuid;
      const employee = await Employee.findOne({
        where: { uuid: targetEmployeeUuid, organizationUuid },
        transaction
      });

      if (!employee) {
        throw new Throw()
          .customCode(404)
          .customMessage("Employee not found")
          .build();
      }

      // Get organization's working days from PaySchedule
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

      // Check if any date in the range falls on weekend using native Date
      const startDateObj = new Date(dateFrom);
      const endDateObj = new Date(dateTo);
      const weekendConflicts = [];
      
      let currentDate = new Date(startDateObj);
      while (currentDate <= endDateObj) {
        const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 6 = Saturday
        
        if (weekendNumbers.includes(dayOfWeek)) {
          const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === dayOfWeek);
          weekendConflicts.push({
            date: currentDate.toISOString().split('T')[0], // YYYY-MM-DD format
            day: dayName
          });
        }
        
        // Move to next day
        currentDate.setDate(currentDate.getDate() + 1);
        
        // Safety break to prevent infinite loop
        if (currentDate - startDateObj > 100 * 24 * 60 * 60 * 1000) break; // 100 days
      }

      if (weekendConflicts?.length > 0) {
        const conflictMessages = weekendConflicts.map(conflict => 
          `${conflict.date} (${conflict.day})`
        ).join(', ');
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot create regulation on weekends: ${conflictMessages}. Working days are: ${workingDays.join(', ')}`)
          .build();
      }

      const { Op } = EmployeeRegilastion.sequelize.Sequelize;
      const existingHoliday = await LeaveTypeHoliday.findOne({
        where: {
          organizationUuid,
          isActive: true,
          [Op.and]: [
            EmployeeRegilastion.sequelize.literal(`DATE("date") >= '${dateFrom}'`),
            EmployeeRegilastion.sequelize.literal(`DATE("date") <= '${dateTo}'`)
          ]
        },
        transaction,
      });
      if (existingHoliday) {
        const holidayDateString = new Date(existingHoliday.date).toISOString().split('T')[0];
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot create regulation on holiday: ${existingHoliday.name} (${holidayDateString})`)
          .build();
      }
      const existingLeave = await LeaveEmployee.findOne({
        where: {
          organizationUuid,
          employeeUuid: targetEmployeeUuid,
          status: {
            [Op.in]: ['pending', 'approved', 'draft']
          },
          [Op.and]: [
            LeaveEmployee.sequelize.literal(`DATE("dateFrom") <= '${dateTo}'`),
            LeaveEmployee.sequelize.literal(`DATE("dateTo") >= '${dateFrom}'`)
          ]
        },
        transaction,
      });

      if (existingLeave) {
        const leaveFromString = new Date(existingLeave.dateFrom).toISOString().split('T')[0];
        const leaveToString = new Date(existingLeave.dateTo).toISOString().split('T')[0];
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Employee has ${existingLeave.status} leave request conflicting with regulation dates from ${leaveFromString} to ${leaveToString}`)
          .build();
      }

      const existingRegulation = await EmployeeRegilastion.findOne({
        where: {
          organizationUuid,
          employeeUuid: targetEmployeeUuid,
          status: {
            [Op.in]: ['pending', 'approved', 'draft']
          },
          [Op.and]: [
            EmployeeRegilastion.sequelize.literal(`DATE("dateFrom") <= '${dateTo}'`),
            EmployeeRegilastion.sequelize.literal(`DATE("dateTo") >= '${dateFrom}'`)
          ]
        },
        transaction,
      });

      if (existingRegulation) {
        const regFromString = new Date(existingRegulation.dateFrom).toISOString().split('T')[0];
        const regToString = new Date(existingRegulation.dateTo).toISOString().split('T')[0];
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Employee has ${existingRegulation.status} regulation conflicting with dates from ${regFromString} to ${regToString}`)
          .build();
      }

      // ✅ NEW: Check if regulation detail times conflict with existing attendance
      for (const detail of details || []) {
        const detailCheckInStr = detail.actualCheckIn;
        const detailCheckOutStr = detail.actualCheckOut;
        
        const conflictingAttendance = await AttendanceEmployee.findOne({
          where: {
            organizationUuid,
            employeeUuid: targetEmployeeUuid,
            [Op.or]: [
              // Detail time overlaps with attendance (check if times intersect)
              {
                [Op.and]: [
                  AttendanceEmployee.sequelize.literal(`"checkIn" <= '${detailCheckOutStr}'`),
                  AttendanceEmployee.sequelize.literal(`"checkOut" >= '${detailCheckInStr}'`)
                ]
              }
            ]
          },
          transaction
        });

        if (conflictingAttendance) {
          const regulationCheckIn = dayjs(detailCheckInStr).format('DD MMM YYYY HH:mm');
          const regulationCheckOut = dayjs(detailCheckOutStr).format('DD MMM YYYY HH:mm');
          const attendanceCheckIn = dayjs(conflictingAttendance.checkIn).format('DD MMM YYYY HH:mm');
          const attendanceCheckOut = dayjs(conflictingAttendance.checkOut).format('DD MMM YYYY HH:mm');
          
          throw new Throw()
            .customCode(400)
            .customMessage(`Time conflict detected: Regulation ${regulationCheckIn} - ${regulationCheckOut} overlaps with existing attendance ${attendanceCheckIn} - ${attendanceCheckOut}`)
            .build();
        }
      }

      const regulationUuid = uuidv4();
      const newRegulation = await EmployeeRegilastion.create({
        uuid: regulationUuid,
        organizationUuid,
        employeeUuid: targetEmployeeUuid,
        dateFrom: dateFrom,
        dateTo: dateTo,
        reason,
        status: 'pending'
      }, { 
        transaction,
      });
      const regulationDetails = [];
      if (details && Array.isArray(details) && details?.length > 0) { 
        for (const [index, detail] of details.entries()) {
          if (!detail.date) {
            throw new Throw()
              .customCode(400)
              .customMessage("Date is required for each regulation detail")
              .build();
          }

          if (!detail.actualCheckIn || !detail.actualCheckOut) {
            throw new Throw()
              .customCode(400)
              .customMessage("actualCheckIn and actualCheckOut are required for each regulation detail")
              .build();
          }

          // Validate detail date is not weekend (using native Date)
          const detailDateObj = new Date(detail.date);
          const detailDayOfWeek = detailDateObj.getDay();
          
          if (weekendNumbers.includes(detailDayOfWeek)) {
            const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === detailDayOfWeek);
            throw new Throw()
              .customCode(400)
              .customMessage(`Detail ${index + 1}: date ${detail.date} falls on weekend (${dayName}) and is not allowed. Working days are: ${workingDays.join(', ')}`)
              .build();
          }

          // Validate detail date is within regulation range
          if (detail.date < dateFrom || detail.date > dateTo) {
            throw new Throw()
              .customCode(400)
              .customMessage(`Detail ${index + 1}: date ${detail.date} must be within regulation period ${dateFrom} to ${dateTo}`)
              .build();
          }

          try {
            // Extract time from ISO strings for actualCheckIn/Out
            const actualCheckInTime = detail.actualCheckIn ? 
              new Date(detail.actualCheckIn).toTimeString().split(' ')[0] : null;
            const actualCheckOutTime = detail.actualCheckOut ? 
              new Date(detail.actualCheckOut).toTimeString().split(' ')[0] : null;
            const loggedCheckInTime = detail.loggedCheckIn ? 
              new Date(detail.loggedCheckIn).toTimeString().split(' ')[0] : null;
            const loggedCheckOutTime = detail.loggedCheckOut ? 
              new Date(detail.loggedCheckOut).toTimeString().split(' ')[0] : null;

            const detailRecord = await EmployeeRegilastionDetail.create({
              uuid: uuidv4(),
              organizationUuid,
              employeeRegilastionUuid: regulationUuid,
              date: detail.date,
              loggedCheckIn: loggedCheckInTime,
              loggedCheckOut: loggedCheckOutTime,
              actualCheckIn: actualCheckInTime,
              actualCheckOut: actualCheckOutTime
            }, { 
              transaction,
            });
            
            regulationDetails.push(detailRecord);
          } catch (detailError) {
            throw new Throw()
              .customCode(400)
              .customMessage(`Invalid date/time format in regulation detail ${index + 1}: ${detailError.message}`)
              .build();
          }
        }
      }

      await transaction.commit();
      return "Employee regulation created successfully";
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
          .customMessage("Invalid foreign key reference in regulation data")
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
        .customMessage(`Failed to create employee regulation: ${error.message}`)
        .build();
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
      
      // ✅ FORMAT SETIAP REGULATION
      const formattedData = data.map(regulation => {
        const regulationJson = regulation.toJSON();
        
        if (regulationJson.EmployeeRegilastionDetails) {
          regulationJson.EmployeeRegilastionDetails = 
            regulationJson.EmployeeRegilastionDetails.map(detail => {
              return {
                ...detail,
                actualCheckIn: detail.actualCheckIn 
                  ? `${detail.date.split('T')[0]}T${detail.actualCheckIn}` 
                  : null,
                actualCheckOut: detail.actualCheckOut 
                  ? `${detail.date.split('T')[0]}T${detail.actualCheckOut}` 
                  : null,
                loggedCheckIn: detail.loggedCheckIn 
                  ? `${detail.date.split('T')[0]}T${detail.loggedCheckIn}` 
                  : null,
                loggedCheckOut: detail.loggedCheckOut 
                  ? `${detail.date.split('T')[0]}T${detail.loggedCheckOut}` 
                  : null,
              };
            });
        }
        
        return regulationJson;
      });
      
      return new List(formattedData)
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

      // ✅ Format details sebelum return
      const formattedRegulation = regulation.toJSON();
      
      if (formattedRegulation.EmployeeRegilastionDetails) {
        formattedRegulation.EmployeeRegilastionDetails = 
          formattedRegulation.EmployeeRegilastionDetails.map(detail => {
            return {
              ...detail,
              // Combine date + time untuk actualCheckIn
              actualCheckIn: detail.actualCheckIn 
                ? `${detail.date.split('T')[0]}T${detail.actualCheckIn}` 
                : null,
              // Combine date + time untuk actualCheckOut  
              actualCheckOut: detail.actualCheckOut 
                ? `${detail.date.split('T')[0]}T${detail.actualCheckOut}` 
                : null,
              // Combine date + time untuk loggedCheckIn
              loggedCheckIn: detail.loggedCheckIn 
                ? `${detail.date.split('T')[0]}T${detail.loggedCheckIn}` 
                : null,
              // Combine date + time untuk loggedCheckOut
              loggedCheckOut: detail.loggedCheckOut 
                ? `${detail.date.split('T')[0]}T${detail.loggedCheckOut}` 
                : null,
            };
          });
      }

      return formattedRegulation;
    } catch (error) {
      throw error;
    }
  }

  static async update(input, organizationUuid, uuid, type, employeeUuid, auth) {
    const transaction = await EmployeeRegilastion.sequelize.transaction();
    try {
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
        throw new Throw()
          .customCode(404)
          .customMessage("Employee regulation not found")
          .build();
      }

      if (input.status && !input.dateFrom && !input.dateTo && !input.reason) {   
          // Status lain (approve/reject): butuh permission
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid,
            'Attendance Regularization Requests',
            'Approve'
          );
          
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to Apporve Regularization Request`)
              .build();
          }
          await regulation.update({
          status: input.status,
        }, { 
          transaction,
        });

        await transaction.commit();
        return 'Employee regulation status updated successfully';
      }

      const hasPermission = await MiddlewareAuth.checkPermission(
        auth.roleUuid,
        'Attendance',
        'Edit'
      );
      
      if (!hasPermission) {
        throw new Throw()
          .customCode(401)
          .customMessage(`Unauthorized to Edit`)
          .build();
      }

      const { dateFrom, dateTo, reason, details } = input;
      if (!dateFrom || !dateTo || !reason) {
        throw new Throw()
          .customCode(400)
          .customMessage("dateFrom, dateTo, and reason are required for regulation update")
          .build();
      }

      // ===========================================
      // DATE VALIDATION (NO DAYJS!)
      // ===========================================

      // Simple date comparison using strings (YYYY-MM-DD format)
      if (dateTo < dateFrom) {
        throw new Throw()
          .customCode(400)
          .customMessage("End date must be after or equal to start date")
          .build();
      }

      // ✅ NEW: Check for future dates
      const today = dayjs().startOf('day').format('YYYY-MM-DD');
      const dateFromFormatted = dayjs(dateFrom).format('YYYY-MM-DD');
      const dateToFormatted = dayjs(dateTo).format('YYYY-MM-DD');
      
      if (dateFromFormatted > today) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot update regulation for future dates. Start date ${dateFromFormatted} is after today ${today}`)
          .build();
      }
      
      if (dateToFormatted > today) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot update regulation for future dates. End date ${dateToFormatted} is after today ${today}`)
          .build();
      }

      const targetEmployeeUuid = employeeUuid || regulation.employeeUuid;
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

      // Check if any date in the range falls on weekend using native Date
      const startDateObj = new Date(dateFrom);
      const endDateObj = new Date(dateTo);
      const weekendConflicts = [];
      let currentDate = new Date(startDateObj);
      while (currentDate <= endDateObj) {
        const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 6 = Saturday
        const dateString = currentDate.toISOString().split('T')[0]; // YYYY-MM-DD
        if (weekendNumbers.includes(dayOfWeek)) {
          const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === dayOfWeek);
          weekendConflicts.push({
            date: dateString,
            day: dayName
          });
        }
        
        // Move to next day
        currentDate.setDate(currentDate.getDate() + 1);
        
        // Safety break to prevent infinite loop
        if (currentDate - startDateObj > 100 * 24 * 60 * 60 * 1000) break; // 100 days
      }

      if (weekendConflicts?.length > 0) {
        const conflictMessages = weekendConflicts.map(conflict => 
          `${conflict.date} (${conflict.day})`
        ).join(', ');
        
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot update regulation on weekends: ${conflictMessages}. Working days are: ${workingDays.join(', ')}`)
          .build();
      }
      const { Op } = EmployeeRegilastion.sequelize.Sequelize;
      const existingHoliday = await LeaveTypeHoliday.findOne({
        where: {
          organizationUuid,
          isActive: true,
          [Op.and]: [
            LeaveTypeHoliday.sequelize.literal(`DATE("date") >= '${dateFrom}'`),
            LeaveTypeHoliday.sequelize.literal(`DATE("date") <= '${dateTo}'`)
          ]
        },
        transaction,
      });
      if (existingHoliday) {
        const holidayDateString = new Date(existingHoliday.date).toISOString().split('T')[0];
        throw new Throw()
          .customCode(400)
          .customMessage(`Cannot update regulation on holiday: ${existingHoliday.name} (${holidayDateString})`)
          .build();
      }

      const existingLeave = await LeaveEmployee.findOne({
        where: {
          organizationUuid,
          employeeUuid: targetEmployeeUuid,
          status: {
            [Op.in]: ['pending', 'approved', 'draft']  // Active leave statuses
          },
          [Op.and]: [
            LeaveEmployee.sequelize.literal(`DATE("dateFrom") <= '${dateTo}'`),
            LeaveEmployee.sequelize.literal(`DATE("dateTo") >= '${dateFrom}'`)
          ]
        },
        transaction,
      });
      if (existingLeave) {
        const leaveFromString = new Date(existingLeave.dateFrom).toISOString().split('T')[0];
        const leaveToString = new Date(existingLeave.dateTo).toISOString().split('T')[0];
        throw new Throw()
          .customCode(400)
          .customMessage(`Employee has ${existingLeave.status} leave request conflicting with regulation dates from ${leaveFromString} to ${leaveToString}`)
          .build();
      }

      const existingRegulation = await EmployeeRegilastion.findOne({
        where: {
          organizationUuid,
          employeeUuid: targetEmployeeUuid,
          uuid: {
            [Op.ne]: uuid  // Exclude current record being updated
          },
          status: {
            [Op.in]: ['pending', 'approved', 'draft']  // Active regulation statuses
          },
          [Op.and]: [
            EmployeeRegilastion.sequelize.literal(`DATE("dateFrom") <= '${dateTo}'`),
            EmployeeRegilastion.sequelize.literal(`DATE("dateTo") >= '${dateFrom}'`)
          ]
        },
        transaction,
      });
      if (existingRegulation) {
        const regFromString = new Date(existingRegulation.dateFrom).toISOString().split('T')[0];
        const regToString = new Date(existingRegulation.dateTo).toISOString().split('T')[0];
        throw new Throw()
          .customCode(400)
          .customMessage(`Employee regulation already exists for the selected date range from ${regFromString} to ${regToString}`)
          .build();
      }

      await regulation.update({
        dateFrom: dateFrom,  // Direct string assignment
        dateTo: dateTo,      // Direct string assignment
        reason: reason,
        status: 'pending'    // Reset status to pending when updated
      }, { 
        transaction,
      });

      let newDetails = [];
      if (details && Array.isArray(details) && details.length > 0) {
        await EmployeeRegilastionDetail.destroy({
          where: {
            employeeRegilastionUuid: uuid,
            organizationUuid: organizationUuid
          },
          transaction,
        });

        for (const [index, detail] of details.entries()) {
          if (!detail.date) {
            throw new Throw()
              .customCode(400)
              .customMessage("Date is required for each regulation detail")
              .build();
          }

          if (!detail.actualCheckIn || !detail.actualCheckOut) {
            throw new Throw()
              .customCode(400)
              .customMessage("actualCheckIn and actualCheckOut are required for each regulation detail")
              .build();
          }

          // Validate detail date is not weekend (using native Date)
          const detailDateObj = new Date(detail.date);
          const detailDayOfWeek = detailDateObj.getDay();
          
          if (weekendNumbers.includes(detailDayOfWeek)) {
            const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === detailDayOfWeek);
            throw new Throw()
              .customCode(400)
              .customMessage(`Detail ${index + 1}: date ${detail.date} falls on weekend (${dayName}) and is not allowed. Working days are: ${workingDays.join(', ')}`)
              .build();
          }

          // Validate detail date is within regulation range (string comparison)
          if (detail.date < dateFrom || detail.date > dateTo) {
            throw new Throw()
              .customCode(400)
              .customMessage(`Detail ${index + 1}: date ${detail.date} must be within regulation period ${dateFrom} to ${dateTo}`)
              .build();
          }

          try {
            // Extract time from ISO strings (NO DAYJS!)
            const actualCheckInTime = detail.actualCheckIn ? 
              new Date(detail.actualCheckIn).toTimeString().split(' ')[0] : null;
            const actualCheckOutTime = detail.actualCheckOut ? 
              new Date(detail.actualCheckOut).toTimeString().split(' ')[0] : null;
            const loggedCheckInTime = detail.loggedCheckIn ? 
              new Date(detail.loggedCheckIn).toTimeString().split(' ')[0] : null;
            const loggedCheckOutTime = detail.loggedCheckOut ? 
              new Date(detail.loggedCheckOut).toTimeString().split(' ')[0] : null;

            const detailRecord = await EmployeeRegilastionDetail.create({
              uuid: uuidv4(),
              organizationUuid,
              employeeRegilastionUuid: uuid,
              date: detail.date,  // Direct string assignment
              loggedCheckIn: loggedCheckInTime,
              loggedCheckOut: loggedCheckOutTime,
              actualCheckIn: actualCheckInTime,
              actualCheckOut: actualCheckOutTime
            }, { 
              transaction,
            });
            
            newDetails.push(detailRecord);
          } catch (detailError) {
            throw new Throw()
              .customCode(400)
              .customMessage(`Invalid date/time format in regulation detail ${index + 1}: ${detailError.message}`)
              .build();
          }
        }
      }

      await transaction.commit();

      // ✅ QUERY ULANG & FORMAT SEBELUM RETURN
      const updatedRegulation = await EmployeeRegilastion.findOne({
        where: { 
          uuid,
          organizationUuid 
        },
        include: [{
          model: EmployeeRegilastionDetail,
          as: 'EmployeeRegilastionDetails'
        }]
      });

      if (updatedRegulation && updatedRegulation.EmployeeRegilastionDetails) {
        const formattedRegulation = updatedRegulation.toJSON();
        formattedRegulation.EmployeeRegilastionDetails = 
          formattedRegulation.EmployeeRegilastionDetails.map(detail => {
            return {
              ...detail,
              actualCheckIn: detail.actualCheckIn 
                ? `${detail.date.split('T')[0]}T${detail.actualCheckIn}` 
                : null,
              actualCheckOut: detail.actualCheckOut 
                ? `${detail.date.split('T')[0]}T${detail.actualCheckOut}` 
                : null,
              loggedCheckIn: detail.loggedCheckIn 
                ? `${detail.date.split('T')[0]}T${detail.loggedCheckIn}` 
                : null,
              loggedCheckOut: detail.loggedCheckOut 
                ? `${detail.date.split('T')[0]}T${detail.loggedCheckOut}` 
                : null,
            };
          });
        return formattedRegulation;
      }

      return "Employee regulation updated successfully";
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
          .customMessage("Invalid foreign key reference in regulation data")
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
        .customMessage(`Failed to update employee regulation: ${error.message}`)
        .build();
    }
  }
}

module.exports = ServiceRegulation;