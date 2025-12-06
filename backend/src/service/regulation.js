if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const { Op } = require("sequelize");
const { Throw, List } = require('../../helper/response');
const { EmployeeRegilastion, EmployeeRegilastionDetail, Employee, LeaveTypeHoliday, LeaveEmployee, PaySchedule, AttendanceEmployee } = require('../database/models');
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
      
      if (dateTo < dateFrom) {
        throw new Throw()
          .customCode(400)
          .customMessage("End date must be after or equal to start date")
          .build();
      }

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
            .customMessage(`Cannot create regulation for ${payrunCheck.periodMonth}. Payrun already exists with status: ${payrunCheck.payrunStatus}`)
            .build();
        }
        
        checkMonth = checkMonth.add(1, 'month');
      }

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

      const startDateObj = new Date(dateFrom);
      const endDateObj = new Date(dateTo);
      const weekendConflicts = [];
      
      let currentDate = new Date(startDateObj);
      while (currentDate <= endDateObj) {
        const dayOfWeek = currentDate.getDay();
        
        if (weekendNumbers.includes(dayOfWeek)) {
          const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === dayOfWeek);
          weekendConflicts.push({
            date: currentDate.toISOString().split('T')[0],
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
          .customMessage(`Cannot create regulation on weekends: ${conflictMessages}. Working days are: ${workingDays.join(', ')}`)
          .build();
      }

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
          .customMessage(`Cannot create regulation on holiday: ${existingHoliday.holidayName} (${holidayStartString} to ${holidayEndString})`)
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

      // ✅ Check time conflict pada detail level SEBELUM create regulation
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

          const detailDateObj = new Date(detail.date);
          const detailDayOfWeek = detailDateObj.getDay();
          
          if (weekendNumbers.includes(detailDayOfWeek)) {
            const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === detailDayOfWeek);
            throw new Throw()
              .customCode(400)
              .customMessage(`Detail ${index + 1}: date ${detail.date} falls on weekend (${dayName}) and is not allowed. Working days are: ${workingDays.join(', ')}`)
              .build();
          }

          // ✅ FIX: Use formatted dates for comparison
          const detailDateFormatted = dayjs(detail.date).format('YYYY-MM-DD');
          if (detailDateFormatted < dateFromFormatted || detailDateFormatted > dateToFormatted) {
            throw new Throw()
              .customCode(400)
              .customMessage(`Detail ${index + 1}: date ${detail.date} must be within regulation period ${dateFromFormatted} to ${dateToFormatted}`)
              .build();
          }

          const detailDate = detailDateFormatted;
          // ✅ FIX: Extract TIME ONLY (remove date part)
          const newCheckInTime = detail.actualCheckIn 
            ? (detail.actualCheckIn.includes('T') ? detail.actualCheckIn.split('T')[1] : detail.actualCheckIn)
            : null;
          const newCheckOutTime = detail.actualCheckOut 
            ? (detail.actualCheckOut.includes('T') ? detail.actualCheckOut.split('T')[1] : detail.actualCheckOut)
            : null;

          // ✅ Find ALL existing details for this date (dari SEMUA regulation, bukan exclude apapun)
          const existingDetails = await EmployeeRegilastionDetail.findAll({
            where: {
              organizationUuid,
              date: EmployeeRegilastionDetail.sequelize.where(
                EmployeeRegilastionDetail.sequelize.fn('DATE', EmployeeRegilastionDetail.sequelize.col('date')),
                Op.eq,
                detailDate
              )
            },
            include: [{
              model: EmployeeRegilastion,
              where: {
                employeeUuid: targetEmployeeUuid,
                status: { [Op.in]: ['pending', 'approved', 'draft'] }
              },
              attributes: []
            }],
            raw: true,
            transaction
          });

          for (const existing of existingDetails) {
            const existingCheckIn = existing.actualCheckIn;
            const existingCheckOut = existing.actualCheckOut;

            // ✅ Overlap logic: new.start < existing.end AND new.end > existing.start
            if (newCheckInTime < existingCheckOut && newCheckOutTime > existingCheckIn) {
              throw new Throw()
                .customCode(400)
                .customMessage(
                  `Detail ${index + 1}: Time conflict on ${detailDate}. ` +
                  `Time ${newCheckInTime} - ${newCheckOutTime} ` +
                  `overlaps with existing regulation ${existingCheckIn} - ${existingCheckOut}`
                )
                .build();
            }
          }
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
          try {
            const actualCheckInTime = detail.actualCheckIn ? 
              detail.actualCheckIn.split('T')[1] : null;
            const actualCheckOutTime = detail.actualCheckOut ? 
              detail.actualCheckOut.split('T')[1] : null;
            const loggedCheckInTime = detail.loggedCheckIn ? 
              detail.loggedCheckIn.split('T')[1] : null;
            const loggedCheckOutTime = detail.loggedCheckOut ? 
              detail.loggedCheckOut.split('T')[1] : null;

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
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Attendance Regularization Requests',
          'Approve'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Approve Regularization Request`)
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

      if (dateTo < dateFrom) {
        throw new Throw()
          .customCode(400)
          .customMessage("End date must be after or equal to start date")
          .build();
      }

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

      const startDateObj = new Date(dateFrom);
      const endDateObj = new Date(dateTo);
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
          .customMessage(`Cannot update regulation on weekends: ${conflictMessages}. Working days are: ${workingDays.join(', ')}`)
          .build();
      }

      const { Op } = EmployeeRegilastion.sequelize.Sequelize;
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
          .customMessage(`Cannot update regulation on holiday: ${existingHoliday.holidayName} (${holidayStartString} to ${holidayEndString})`)
          .build();
      }

      const existingLeave = await LeaveEmployee.findOne({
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

      if (existingLeave) {
        const leaveFromString = new Date(existingLeave.dateFrom).toISOString().split('T')[0];
        const leaveToString = new Date(existingLeave.dateTo).toISOString().split('T')[0];
        throw new Throw()
          .customCode(400)
          .customMessage(`Employee has ${existingLeave.status} leave request conflicting with regulation dates from ${leaveFromString} to ${leaveToString}`)
          .build();
      }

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

          const detailDateObj = new Date(detail.date);
          const detailDayOfWeek = detailDateObj.getDay();
          
          if (weekendNumbers.includes(detailDayOfWeek)) {
            const dayName = Object.keys(dayMapping).find(key => dayMapping[key] === detailDayOfWeek);
            throw new Throw()
              .customCode(400)
              .customMessage(`Detail ${index + 1}: date ${detail.date} falls on weekend (${dayName}) and is not allowed. Working days are: ${workingDays.join(', ')}`)
              .build();
          }

          // ✅ FIX: Use formatted dates for comparison
          const detailDateFormatted = dayjs(detail.date).format('YYYY-MM-DD');
          if (detailDateFormatted < dateFromFormatted || detailDateFormatted > dateToFormatted) {
            throw new Throw()
              .customCode(400)
              .customMessage(`Detail ${index + 1}: date ${detail.date} must be within regulation period ${dateFromFormatted} to ${dateToFormatted}`)
              .build();
          }

          const detailDate = detailDateFormatted;
          const newCheckInTime = detail.actualCheckIn 
            ? (detail.actualCheckIn.includes('T') ? detail.actualCheckIn.split('T')[1] : detail.actualCheckIn)
            : null;
          const newCheckOutTime = detail.actualCheckOut 
            ? (detail.actualCheckOut.includes('T') ? detail.actualCheckOut.split('T')[1] : detail.actualCheckOut)
            : null;

          const existingDetails = await EmployeeRegilastionDetail.findAll({
            where: {
              organizationUuid,
              date: EmployeeRegilastionDetail.sequelize.where(
                EmployeeRegilastionDetail.sequelize.fn('DATE', EmployeeRegilastionDetail.sequelize.col('date')),
                Op.eq,
                detailDate
              ),
              employeeRegilastionUuid: {
                [Op.ne]: uuid
              }
            },
            include: [{
              model: EmployeeRegilastion,
              where: {
                employeeUuid: targetEmployeeUuid,
                status: { [Op.in]: ['pending', 'approved', 'draft'] }
              },
              attributes: []
            }],
            raw: true,
            transaction
          });

          for (const existing of existingDetails) {
            const existingCheckIn = existing.actualCheckIn;
            const existingCheckOut = existing.actualCheckOut;

            if (newCheckInTime < existingCheckOut && newCheckOutTime > existingCheckIn) {
              throw new Throw()
                .customCode(400)
                .customMessage(
                  `Detail ${index + 1}: Time conflict on ${detailDate}. ` +
                  `New time ${newCheckInTime} - ${newCheckOutTime} ` +
                  `overlaps with existing regulation ${existingCheckIn} - ${existingCheckOut}`
                )
                .build();
            }
          }
        }
      }

      await regulation.update({
        dateFrom: dateFrom,
        dateTo: dateTo,
        reason: reason,
        status: 'pending'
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
          try {
            const actualCheckInTime = detail.actualCheckIn ? 
              detail.actualCheckIn.split('T')[1] : null;
            const actualCheckOutTime = detail.actualCheckOut ? 
              detail.actualCheckOut.split('T')[1] : null;
            const loggedCheckInTime = detail.loggedCheckIn ? 
              detail.loggedCheckIn.split('T')[1] : null;
            const loggedCheckOutTime = detail.loggedCheckOut ? 
              detail.loggedCheckOut.split('T')[1] : null;

            const detailRecord = await EmployeeRegilastionDetail.create({
              uuid: uuidv4(),
              organizationUuid,
              employeeRegilastionUuid: uuid,
              date: detail.date,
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

  static async get(organizationUuid, pagination, type, employeeUuid = null, filters = {}) {
    try {
      const { page, limit, offset } = pagination
      const { period, employeeUuid: filterEmployeeUuid, status: filterStatus } = filters;
      const whereClause = {
        organizationUuid,
      }
      if (type != "all" && employeeUuid) {
        whereClause.employeeUuid = employeeUuid
      }
      // Filter by employeeUuid from query parameter (for admin portal filtering)
      if (filterEmployeeUuid && filterEmployeeUuid !== "") {
        whereClause.employeeUuid = filterEmployeeUuid;
      }
      // Filter by status
      if (filterStatus && filterStatus !== "all") {
        whereClause.status = filterStatus;
      } else if (type === "all" && !filterStatus) {
        whereClause.status = { [Op.ne]: "canceled" };
      }
      // Filter by period (format: YYYY-MM)
      if (period) {
        const startDate = dayjs(period).startOf('month').format('YYYY-MM-DD');
        const endDate = dayjs(period).endOf('month').format('YYYY-MM-DD');
        // Find regulations that overlap with the selected month
        // Regulation overlaps if: dateFrom <= endDate AND dateTo >= startDate
        whereClause.dateFrom = { [Op.lte]: endDate };
        whereClause.dateTo = { [Op.gte]: startDate };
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
      
      const formattedData = data.map(regulation => {
        const regulationJson = regulation.toJSON();
        
        if (regulationJson.EmployeeRegilastionDetails) {
          regulationJson.EmployeeRegilastionDetails = 
            regulationJson.EmployeeRegilastionDetails.map(detail => {
              const dateStr = dayjs(detail.date).format('YYYY-MM-DD');
              
              return {
                ...detail,
                actualCheckIn: detail.actualCheckIn 
                  ? `${dateStr}T${detail.actualCheckIn}` 
                  : null,
                actualCheckOut: detail.actualCheckOut 
                  ? `${dateStr}T${detail.actualCheckOut}` 
                  : null,
                loggedCheckIn: detail.loggedCheckIn 
                  ? `${dateStr}T${detail.loggedCheckIn}` 
                  : null,
                loggedCheckOut: detail.loggedCheckOut 
                  ? `${dateStr}T${detail.loggedCheckOut}` 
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

      const formattedRegulation = regulation.toJSON();
      
      if (formattedRegulation.EmployeeRegilastionDetails) {
        formattedRegulation.EmployeeRegilastionDetails = 
          formattedRegulation.EmployeeRegilastionDetails.map(detail => {
            const dateStr = dayjs(detail.date).format('YYYY-MM-DD');
            
            return {
              ...detail,
              actualCheckIn: detail.actualCheckIn 
                ? `${dateStr}T${detail.actualCheckIn}` 
                : null,
              actualCheckOut: detail.actualCheckOut 
                ? `${dateStr}T${detail.actualCheckOut}` 
                : null,
              loggedCheckIn: detail.loggedCheckIn 
                ? `${dateStr}T${detail.loggedCheckIn}` 
                : null,
              loggedCheckOut: detail.loggedCheckOut 
                ? `${dateStr}T${detail.loggedCheckOut}` 
                : null,
            };
          });
      }

      return formattedRegulation;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = ServiceRegulation;
