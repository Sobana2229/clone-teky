if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Throw } = require('../../helper/response');
const { 
  sequelize, 
  Employee, 
  AttendanceEmployee, 
  Departement, 
  AttendanceAndDepartment, 
  Attendance, 
  AttendanceAndUser, 
  EligibilityCriteriaShift, 
  Shift, 
  AttendanceAndEmploymentType, 
  WorkLocation,
  City,
  EmploymentType,
  EmployeePersonalDetail,
  AttendanceAndShift,
  PaySchedule,
  EmployeeRegilastion,
  EmployeeRegilastionDetail,
  LeaveTypeHoliday, 
  LeaveTypeHolidayApplicableFor,
  LeaveEmployee,
  LeaveTypes,
  AttendanceBreak,
  AttendanceBreakApplicableShift,
  ShiftEmployee,
  BreakEmployee,
  EffectiveDayBreakPlan,
  PayrunEmployeeSummary,
  Designation,
  ReimbursementEmployeePortal,
  ReimbursementEmployeePortalBill,
  Loan,
  LoanName,
  LoanPayment
} = require('../database/models')
const { Op } = require("sequelize");
const dayjs = require('dayjs');
const isSameOrAfter = require('dayjs/plugin/isSameOrAfter');
const isSameOrBefore = require('dayjs/plugin/isSameOrBefore');
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
const { parseTimeToMinutes, formatMinutes, convertTimeStringToDays, compareNetTotalDays, convertDecimalToHHMM } = require('../../helper/globalHalper');
const MiddlewareAuth = require('../middlewares/auth');

class ServiceReport {
  static async formatingAttendance(response) {
    let defaultWorkHour = [];
    response?.result.forEach((el, idx) => {
      const data = el.attendanceDetails;
      const foundEntry = Object.values(data).find((entry) => {
        const status = entry.Status;
        return status === 'Present' || status === "Weekend";
      });
      if (foundEntry) {
        const working = parseTimeToMinutes(foundEntry.WorkingHours);
        const deviation = foundEntry.DeviationTime ? parseTimeToMinutes(foundEntry.DeviationTime) : 0;
        defaultWorkHour.push(working + deviation);
      } else {
        defaultWorkHour.push(null);
      }
    });

    let formatingDatahour = [];
    response?.result.map((el, idx) => {
      const data = el.attendanceDetails;
      let totalWorkedMinutes = 0;
      let expectedPayableMinutes = Math.round(7 * (defaultWorkHour[idx] || 0));

      let payableWorkedMinutes = 0;
      let paidOffMinutes = 0;

      let expectedWorkingMinutes = Math.round(6 * (defaultWorkHour[idx] || 0));
      let workedPresentMinutes = 0;
      let onDutyMinutes = 0;
      let leaveMinutes = 0;
      let holidayMinutes = 0;
      let weekendMinutes = 0;
      let unpaidLeaveMinutes = 0;
      let deviationMinutes = 0;
      let overtimeWeekendMinutes = 0;
      let overtimeHolidayMinutes = 0;
      let overtimeOtherMinutes = 0;
      let paidOffLeaves = 0;
      let present = 0;
      let absent = 0;

      Object.values(data).forEach((entry) => {
        const status = entry.Status;
        const totalHours = parseTimeToMinutes(entry.TotalHours);
        const workingHours = parseTimeToMinutes(entry.WorkingHours);
        const deviationTime = parseTimeToMinutes(entry.DeviationTime);
        const overtime = parseTimeToMinutes(entry.OverTime || "00:00");

        totalWorkedMinutes += totalHours;

        if (status.includes("Present")) {
          workedPresentMinutes += workingHours;
          payableWorkedMinutes += workingHours;
        }

        if (
            status != 'Casual Leave' &&
            status != 'Earned Leave' &&
            status != 'Leave Without Pay' &&
            status != 'Paternity Leave' &&
            status != 'Sabbatical Leave' &&
            status != 'Sick Leave' &&
            status.includes('Leave')
          ) {
          const leaveTime = totalHours < defaultWorkHour[idx] ? Math.round(defaultWorkHour[idx] / 2) : defaultWorkHour[idx];
          leaveMinutes += leaveTime;
          paidOffMinutes += leaveTime;
        }

        if (status == 'Weekend') {
          weekendMinutes += workingHours;
          paidOffMinutes += workingHours;
        }

        deviationMinutes += deviationTime;

        if (
          status == 'Casual Leave' ||
          status == 'Earned Leave' ||
          status == 'Leave Without Pay' ||
          status == 'Paternity Leave' ||
          status == 'Sabbatical Leave' ||
          status == 'Sick Leave'
        ) {
          paidOffLeaves += 1;
          paidOffMinutes += workingHours;
          leaveMinutes += workingHours;
        }

        if (
          status == 'Present' ||
          status !== 'Absent' &&
          status !== 'Weekend' &&
          status !== 'Leave' &&
          status !== 'Earned Leave' &&
          status !== 'Casual Leave' &&
          status !== 'Leave Without Pay' &&
          status !== 'Paternity Leave' &&
          status !== 'Sabbatical Leave' &&
          status !== 'Sick Leave'
        ) {
          if(workingHours < defaultWorkHour[idx]){
            present += 0.5;
          }else{
            present += 1;
          }
        }

        if (status == 'Absent') {
          absent += 1;
        }

        if (overtime > 0 && status !== 'Weekend' && status !== 'Holiday') {
          overtimeOtherMinutes += overtime;
        }
      });

      const unpaidTotal = Math.round(deviationMinutes);
      const paidOffTotal = Math.round(leaveMinutes + holidayMinutes + weekendMinutes);
      const workedTotal = Math.round(workedPresentMinutes + onDutyMinutes);
      const payableTotal = Math.round(payableWorkedMinutes + paidOffMinutes);
      const overtimeTotal = Math.round(overtimeWeekendMinutes + overtimeHolidayMinutes + overtimeOtherMinutes);
      const netTotalOvertime = compareNetTotalDays(formatMinutes(overtimeTotal), formatMinutes(deviationMinutes));

      const hoursData = {
        user: {
          email: el?.employeeDetails["mail id"],
          firstName: el?.employeeDetails["first name"],
          lastName: el?.employeeDetails["last name"],
          id: el?.employeeDetails["id"],
          erecno: el?.employeeDetails["erecno"],
        },
        paidOffLeaves,
        present,
        absent,
        totalWorkedHours: formatMinutes(totalWorkedMinutes),
        expectedPayableHours: formatMinutes(expectedPayableMinutes),
        payableHours: {
          workedHours: formatMinutes(payableWorkedMinutes),
          paidOff: formatMinutes(paidOffMinutes),
          total: formatMinutes(payableTotal)
        },
        expectedWorkingHours: formatMinutes(expectedWorkingMinutes),
        workedHours: {
          present: formatMinutes(workedPresentMinutes),
          onDuty: formatMinutes(onDutyMinutes),
          total: formatMinutes(workedTotal),
        },
        paidOff: {
          leave: formatMinutes(leaveMinutes),
          holiday: formatMinutes(holidayMinutes),
          weekend: formatMinutes(weekendMinutes),
          total: formatMinutes(paidOffTotal),
        },
        unpaidOff: {
          leave: formatMinutes(unpaidLeaveMinutes),
          deviation: formatMinutes(deviationMinutes),
          total: formatMinutes(unpaidTotal),
        },
        overtime: {
          weekend: formatMinutes(overtimeWeekendMinutes),
          holiday: formatMinutes(overtimeHolidayMinutes),
          other: formatMinutes(overtimeOtherMinutes),
          total: formatMinutes(overtimeTotal),
        },
        overtimeOrDeviation: {
          overtime: formatMinutes(overtimeTotal),
          deviation: formatMinutes(deviationMinutes),
          netTotal: netTotalOvertime,
        }
      };

      formatingDatahour.push(hoursData);
    });

    let formatingDataDay = formatingDatahour.map((el,idx) => {
      return {
        user: el?.user,
        expectedPayableDays: convertTimeStringToDays(el.expectedPayableHours, defaultWorkHour[idx]),
        payableDays: {
          workedDays: convertTimeStringToDays(el.payableHours.workedHours, defaultWorkHour[idx]),
          paidOff: convertTimeStringToDays(el.payableHours.paidOff, defaultWorkHour[idx]),
          total: convertTimeStringToDays(el.payableHours.workedHours, defaultWorkHour[idx]) + convertTimeStringToDays(el.payableHours.paidOff, defaultWorkHour[idx])
        },
        expectedWorkingDays: convertTimeStringToDays(el.expectedWorkingHours, defaultWorkHour[idx]),
        workedDays: {
          present: convertTimeStringToDays(el.workedHours.present, defaultWorkHour[idx]),
          onDuty: convertTimeStringToDays(el.workedHours.onDuty, defaultWorkHour[idx]),
          total: convertTimeStringToDays(el.workedHours.present, defaultWorkHour[idx]) + convertTimeStringToDays(el.workedHours.onDuty, defaultWorkHour[idx]),
        },
        paidOff: {
          leave: convertTimeStringToDays(el.paidOff.leave, defaultWorkHour[idx]),
          holiday: convertTimeStringToDays(el.paidOff.holiday, defaultWorkHour[idx]),
          weekend: convertTimeStringToDays(el.paidOff.weekend, defaultWorkHour[idx]),
          total: convertTimeStringToDays(el.paidOff.total, defaultWorkHour[idx]),
        },
        unpaidOff: {
          leave: convertTimeStringToDays(el.unpaidOff.leave, defaultWorkHour[idx]),
          absent: convertTimeStringToDays(el.unpaidOff.leave, defaultWorkHour[idx]) + convertTimeStringToDays(el.unpaidOff.deviation, defaultWorkHour[idx]),
          total: convertTimeStringToDays(el.unpaidOff.total, defaultWorkHour[idx]),
        },
        overtimeOrDeviation: {
          overtime: el.overtimeOrDeviation.overtime,
          deviation: el.overtimeOrDeviation.deviation,
          netTotal: compareNetTotalDays(el.overtimeOrDeviation.overtime, el.overtimeOrDeviation.deviation),
        }
      };
    });

    let sumTotalHour = {
      totalWorkedHoursTotal: 0,
      expectedPayableHours: 0,
      payableHours: {
        workedHours: 0,
        paidOff: 0,
        total: 0
      },
      expectedWorkingHours: 0,
      workedHours: {
        present: 0,
        onDuty: 0,
        total: 0,
      },
      paidOff: {
        leave: 0,
        holiday: 0,
        weekend: 0,
        total: 0,
      },
      unpaidOff: {
        leave: 0,
        deviation: 0,
        total: 0,
      },
      overtime: {
        weekend: 0,
        holiday: 0,
        other: 0,
        total: 0,
      },
      overtimeOrDeviation: {
        overtime: 0,
        deviation: 0,
        netTotal: 0,
      }
    };
    
    formatingDatahour.map((el, idx) => {
      sumTotalHour.totalWorkedHoursTotal += parseTimeToMinutes(el?.totalWorkedHours);
      sumTotalHour.expectedPayableHours += parseTimeToMinutes(el?.expectedPayableHours);
      sumTotalHour.payableHours.workedHours += parseTimeToMinutes(el?.payableHours?.workedHours);
      sumTotalHour.payableHours.paidOff += parseTimeToMinutes(el?.payableHours?.paidOff);
      sumTotalHour.payableHours.total += parseTimeToMinutes(el?.payableHours?.total);
      sumTotalHour.expectedWorkingHours += parseTimeToMinutes(el?.expectedWorkingHours);
      sumTotalHour.workedHours.present += parseTimeToMinutes(el?.workedHours?.present);
      sumTotalHour.workedHours.onDuty += parseTimeToMinutes(el?.workedHours?.onDuty);
      sumTotalHour.workedHours.total += parseTimeToMinutes(el?.workedHours?.total);
      sumTotalHour.paidOff.leave += parseTimeToMinutes(el?.paidOff?.leave);
      sumTotalHour.paidOff.holiday += parseTimeToMinutes(el?.paidOff?.holiday);
      sumTotalHour.paidOff.weekend += parseTimeToMinutes(el?.paidOff?.weekend);
      sumTotalHour.paidOff.total += parseTimeToMinutes(el?.paidOff?.total);
      sumTotalHour.unpaidOff.leave += parseTimeToMinutes(el?.unpaidOff?.leave);
      sumTotalHour.unpaidOff.deviation += parseTimeToMinutes(el?.unpaidOff?.deviation);
      sumTotalHour.unpaidOff.total += parseTimeToMinutes(el?.unpaidOff?.total);
      sumTotalHour.overtime.weekend += parseTimeToMinutes(el?.overtime?.weekend);
      sumTotalHour.overtime.holiday += parseTimeToMinutes(el?.overtime?.holiday);
      sumTotalHour.overtime.other += parseTimeToMinutes(el?.overtime?.other);
      sumTotalHour.overtime.total += parseTimeToMinutes(el?.overtime?.total);
      sumTotalHour.overtimeOrDeviation.overtime += parseTimeToMinutes(el?.overtimeOrDeviation?.overtime);
      sumTotalHour.overtimeOrDeviation.deviation += parseTimeToMinutes(el?.overtimeOrDeviation?.deviation);
      sumTotalHour.overtimeOrDeviation.netTotal += parseTimeToMinutes(el?.overtimeOrDeviation?.netTotal?.formating);
    });

    let formatTotalSumHour = {
      totalWorkedHoursTotal: formatMinutes(sumTotalHour?.totalWorkedHoursTotal),
      expectedPayableHours: formatMinutes(sumTotalHour?.expectedPayableHours),
      payableHours: {
        workedHours: formatMinutes(sumTotalHour?.payableHours?.workedHours),
        paidOff: formatMinutes(sumTotalHour?.payableHours?.paidOff),
        total: formatMinutes(sumTotalHour?.payableHours?.total),
      },
      expectedWorkingHours: formatMinutes(sumTotalHour?.expectedWorkingHours),
      workedHours: {
        present: formatMinutes(sumTotalHour?.workedHours?.present),
        onDuty: formatMinutes(sumTotalHour?.workedHours?.onDuty),
        total: formatMinutes(sumTotalHour?.workedHours?.total),
      },
      paidOff: {
        leave: formatMinutes(sumTotalHour?.paidOff?.leave),
        holiday: formatMinutes(sumTotalHour?.paidOff?.holiday),
        weekend: formatMinutes(sumTotalHour?.paidOff?.weekend),
        total: formatMinutes(sumTotalHour?.paidOff?.total),
      },
      unpaidOff: {
        leave: formatMinutes(sumTotalHour?.unpaidOff?.leave),
        deviation: formatMinutes(sumTotalHour?.unpaidOff?.deviation),
        total: formatMinutes(sumTotalHour?.unpaidOff?.total),
      },
      overtime: {
        weekend: formatMinutes(sumTotalHour?.overtime?.weekend),
        holiday: formatMinutes(sumTotalHour?.overtime?.holiday),
        other: formatMinutes(sumTotalHour?.overtime?.other),
        total: formatMinutes(sumTotalHour?.overtime?.total),
      },
      overtimeOrDeviation: {
        overtime: formatMinutes(sumTotalHour?.overtimeOrDeviation?.overtime),
        deviation: formatMinutes(sumTotalHour?.overtimeOrDeviation?.deviation),
        netTotal: compareNetTotalDays(formatMinutes(sumTotalHour?.overtimeOrDeviation?.overtime), formatMinutes(sumTotalHour?.overtimeOrDeviation?.deviation)),
      }
    }

    let responseData = {
      formatTotalSumHour,
      formatingDataDay,
      formatingDatahour
    }
    return responseData;
  }

  static async getReport(input, organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      // NOTE: shift onlu connenct in departement and city. if have both which one to connect/priority?
      const { startDate, endDate, search } = input;
      const employees = await Employee.findAll({
        where: {
          organizationUuid,
          ...(search && { firstName: search }),
        },
        attributes: ['uuid', 'firstName', 'middleName', 'lastName', 'createdAt', 'email', 'employeeId'],
        include: [
          {
            model: AttendanceEmployee, // check in / check out
            where: {
              createdAt: {
                [Op.between]: [new Date(startDate), new Date(endDate)],
              },
            },
            required: false
          },
          {
            model: Departement,
            include: [
              // attendance
              {
                model: AttendanceAndDepartment,
                include: [
                  {
                    model: Attendance,
                  },
                ],
                required: false
              },
              // shift
              {
                model: EligibilityCriteriaShift,
                include: [
                  {
                    model: Shift,
                  },
                ],
                required: false
              },
            ],
            required: false
          },
        ],
        transaction,
      });

      const formatTime12Hour = (timeString) => {
        if (!timeString) return "00:00 AM";
        try {
          return dayjs(`2000-01-01 ${timeString}`).format('hh:mm A');
        } catch (error) {
          return "00:00 AM";
        }
      };

      const calculateTotalHours = (attendanceRecords) => {
        if (!attendanceRecords || attendanceRecords.length === 0) return "00:00";
        let totalMinutes = 0;
        attendanceRecords.forEach(record => {
          if (record.checkIn && record.checkOut) {
            const checkInTime = dayjs(record.checkIn);
            const checkOutTime = dayjs(record.checkOut);
            totalMinutes += checkOutTime.diff(checkInTime, 'minute');
          }
        });
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      };

      const calculateWorkingHours = (department) => {
        const attendance = department?.AttendanceAndDepartment?.Attendance;
        const shift = department?.EligibilityCriteriaShift?.Shift;
        if (attendance?.hoursSettingMode === "set-manually" && attendance?.fullDayHours) {
          return attendance.fullDayHours.substring(0, 5);
        } else if (shift?.fromTime && shift?.toTime) {
          const startTime = dayjs(`2000-01-01 ${shift.fromTime}`);
          const endTime = dayjs(`2000-01-01 ${shift.toTime}`);
          const diffMinutes = endTime.diff(startTime, 'minute');
          const hours = Math.floor(diffMinutes / 60);
          const minutes = diffMinutes % 60;
          return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }
        return "00:00";
      };

      const calculateDeviationTime = (workingHours, totalHours) => {
        const [workHours, workMinutes] = workingHours.split(':').map(Number);
        const [totalHrs, totalMins] = totalHours.split(':').map(Number);
        const workingMinutes = (workHours * 60) + workMinutes;
        const totalMinutes = (totalHrs * 60) + totalMins;
        const deviationMinutes = workingMinutes - totalMinutes;
        const hours = Math.floor(Math.abs(deviationMinutes) / 60);
        const minutes = Math.abs(deviationMinutes) % 60;
        const sign = deviationMinutes < 0 ? '-' : '+';
        return `${sign}${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      };

      const groupAttendanceByDate = (attendanceRecords) => {
        const grouped = {};
        attendanceRecords.forEach(record => {
          const date = dayjs(record.checkIn).format('YYYY-MM-DD');
          if (!grouped[date]) {
            grouped[date] = [];
          }
          grouped[date].push(record);
        });
        return grouped;
      };

      let result = [];
      employees?.forEach((el) => {
        const attendanceByDate = groupAttendanceByDate(el?.AttendanceEmployees || []);
        const attendanceDetails = {};
        Object.keys(attendanceByDate).forEach(date => {
          const dayAttendance = attendanceByDate[date];
          const totalHours = calculateTotalHours(dayAttendance);
          const workingHours = calculateWorkingHours(el?.Departement);
          attendanceDetails[date] = {
            ShiftStartTime: formatTime12Hour(el?.Departement?.EligibilityCriteriaShift?.Shift?.fromTime),
            Status: (el?.Departement?.EligibilityCriteriaShift?.Shift?.fromTime || el?.WorkLocation?.City?.EligibilityCriteriaShift?.Shift?.fromTime) ? "Present" : "Absent",
            FirstIn_Building: "-",
            LastOut_Location: "-",
            ShiftName: el?.Departement?.EligibilityCriteriaShift?.Shift?.shiftName || el?.WorkLocation?.City?.EligibilityCriteriaShift?.Shift?.shiftName || "-",
            FirstIn_Latitude: "-",
            FirstIn: dayAttendance.length > 0 ? dayjs(dayAttendance[0].checkIn).format('hh:mm A') : "-",
            LastOut_Latitude: "-",
            FirstIn_Longitude: "-",
            FirstIn_Location: "-",
            TotalHours: totalHours,
            LastOut_Longitude: "-",
            WorkingHours: workingHours,
            LastOut_Building: "-",
            LastOut: dayAttendance.length > 0 && dayAttendance[dayAttendance.length - 1].checkOut ? 
                     dayjs(dayAttendance[dayAttendance.length - 1].checkOut).format('hh:mm A') : "-",
            DeviationTime: calculateDeviationTime(workingHours, totalHours),
            ShiftEndTime: formatTime12Hour(el?.Departement?.EligibilityCriteriaShift?.Shift?.toTime),
            OverTime: "00:00" // Default overtime value
          };
        });

        const format = {
          attendanceDetails: attendanceDetails,
          employeeDetails: {
            "mail id": el?.email,
            erecno: el?.employeeId,
            "first name": el?.firstName,
            "middle name": el?.middleName,
            "last name": el?.lastName,
            id: "1",
          },
        };
        result.push(format);
      });

      await transaction.commit();
      const response = { result: result };
      return await this.formatingAttendance(response);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getPayrollLopReport(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const { startDate, endDate, search } = input;
      
      // Build where clause for filtering
      let whereClause = {
        organizationUuid
      };
      
      // Add date range filter if provided
      if (startDate || endDate) {
        whereClause.paymentDate = {};
        if (startDate) {
          whereClause.paymentDate[Op.gte] = dayjs(startDate).startOf('day').toDate();
        }
        if (endDate) {
          whereClause.paymentDate[Op.lte] = dayjs(endDate).endOf('day').toDate();
        }
      }
      
      // Fetch PayrunEmployeeSummaries with employee details
      const payrunEmployeeSummaries = await PayrunEmployeeSummary.findAll({
        where: whereClause,
        include: [
          {
            model: Employee,
            attributes: ['uuid', 'employeeId', 'firstName', 'middleName', 'lastName'],
            include: [
              { model: Departement, attributes: ['name'] },
              { model: Designation, attributes: ['name'] }
            ],
            where: search ? {
              [Op.or]: [
                { firstName: { [Op.iLike]: `%${search}%` } },
                { middleName: { [Op.iLike]: `%${search}%` } },
                { lastName: { [Op.iLike]: `%${search}%` } },
                { employeeId: { [Op.iLike]: `%${search}%` } }
              ]
            } : {}
          }
        ],
        attributes: [
          'paidDay',
          'lopDays', 
          'absent',
          'paymentDate',
          'employeeUuid'
        ],
        order: [['paymentDate', 'DESC']],
        transaction
      });
      
      // Calculate total days in month for each record and format response
      const formattedData = payrunEmployeeSummaries.map(summary => {
        const paymentDate = dayjs(summary.paymentDate);
        const totalDays = paymentDate.daysInMonth();
        
        const employee = summary.Employee;
        const fullName = [employee.firstName, employee.middleName, employee.lastName]
          .filter(name => name)
          .join(' ');
        
        return {
          employeeUuid: employee.uuid,
          employeeId: employee.employeeId,
          employeeName: fullName,
          department: employee.Departement?.name || '',
          designation: employee.Designation?.name || '',
          totalDays: totalDays,
          paidDay: parseFloat(summary.paidDay) || 0,
          lopDays: parseInt(summary.lopDays) || 0,
          absent: parseFloat(summary.absent) || 0,
          paymentDate: summary.paymentDate
        };
      });
      
      await transaction.commit();
      
      return {
        success: true,
        data: formattedData,
        totalCount: formattedData.length
      };
      
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getPaySummaryReport(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const { startDate, endDate, search } = input;
      
      // Build where clause for filtering
      let whereClause = {
        organizationUuid
      };
      
      // Add date range filter if provided
      if (startDate || endDate) {
        whereClause.paymentDate = {};
        if (startDate) {
          whereClause.paymentDate[Op.gte] = dayjs(startDate).startOf('day').toDate();
        }
        if (endDate) {
          whereClause.paymentDate[Op.lte] = dayjs(endDate).endOf('day').toDate();
        }
      }
      
      // Fetch PayrunEmployeeSummaries with employee details
      const payrunEmployeeSummaries = await PayrunEmployeeSummary.findAll({
        where: whereClause,
        include: [
          {
            model: Employee,
            attributes: ['uuid', 'employeeId', 'firstName', 'middleName', 'lastName'],
            where: search ? {
              [Op.or]: [
                { firstName: { [Op.iLike]: `%${search}%` } },
                { middleName: { [Op.iLike]: `%${search}%` } },
                { lastName: { [Op.iLike]: `%${search}%` } },
                { employeeId: { [Op.iLike]: `%${search}%` } }
              ]
            } : {}
          }
        ],
        attributes: [
          'uuid',
          'employeeUuid',
          'netPayMonthly',
          'deductions',
          'grossPay',
          'totalEmployeeMonthly',
          'totalEmployerMonthly',
          'admin',
          'paymentDate'
        ],
        order: [['paymentDate', 'DESC']],
        transaction
      });
      
      // Calculate reimbursements for each employee
      const formattedData = await Promise.all(payrunEmployeeSummaries.map(async (summary) => {
        const employee = summary.Employee;
        const fullName = [employee.firstName, employee.middleName, employee.lastName]
          .filter(name => name)
          .join(' ');
        
        // Calculate benefits = totalEmployeeMonthly + totalEmployerMonthly + admin
        const benefits = (parseFloat(summary.totalEmployeeMonthly) || 0) + 
                         (parseFloat(summary.totalEmployerMonthly) || 0) + 
                         (parseFloat(summary.admin) || 0);
        
        // Calculate reimbursements for this employee in the payrun period
        const paymentDate = dayjs(summary.paymentDate);
        const periodStartDate = paymentDate.subtract(1, 'month').startOf('month').toDate();
        const periodEndDate = paymentDate.subtract(1, 'month').endOf('month').toDate();
        
        const reimbursements = await ReimbursementEmployeePortal.findAll({
          where: {
            employeeUuid: employee.uuid,
            organizationUuid,
            status: 'approve',
            claimDate: {
              [Op.between]: [periodStartDate, periodEndDate]
            }
          },
          attributes: ['approvedAmount'],
          transaction
        });
        
        const totalReimbursementAmount = reimbursements.reduce((sum, reimb) => {
          return sum + (parseFloat(reimb.approvedAmount) || 0);
        }, 0);
        
        return {
          employeeUuid: employee.uuid,
          employeeId: employee.employeeId,
          employeeName: fullName,
          grossPay: parseFloat(summary.grossPay) || 0,
          benefits: benefits,
          deductions: parseFloat(summary.deductions) || 0,
          reimbursements: totalReimbursementAmount,
          netPay: parseFloat(summary.netPayMonthly) || 0,
          paymentDate: summary.paymentDate
        };
      }));
      
      await transaction.commit();
      
      return {
        success: true,
        data: formattedData,
        totalCount: formattedData.length
      };
      
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Bulk fetch Salary Statement data for all employees in a period
   * Returns detailed earnings breakdown for each employee
   */
  static async getSalaryStatementReport(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const { startDate, endDate, search } = input;

      // Build where clause for filtering
      let whereClause = {
        organizationUuid
      };

      // Add date range filter if provided
      if (startDate || endDate) {
        whereClause.paymentDate = {};
        if (startDate) {
          whereClause.paymentDate[Op.gte] = dayjs(startDate).startOf('day').toDate();
        }
        if (endDate) {
          whereClause.paymentDate[Op.lte] = dayjs(endDate).endOf('day').toDate();
        }
      }

      // Fetch PayrunEmployeeSummaries with ALL earnings columns (no attributes filter = get all)
      const payrunEmployeeSummaries = await PayrunEmployeeSummary.findAll({
        where: whereClause,
        include: [
          {
            model: Employee,
            attributes: ['uuid', 'employeeId', 'firstName', 'middleName', 'lastName'],
            where: search ? {
              [Op.or]: [
                { firstName: { [Op.iLike]: `%${search}%` } },
                { middleName: { [Op.iLike]: `%${search}%` } },
                { lastName: { [Op.iLike]: `%${search}%` } },
                { employeeId: { [Op.iLike]: `%${search}%` } }
              ]
            } : {}
          }
        ],
        order: [['paymentDate', 'DESC']],
        transaction
      });

      // Format data with all earnings breakdown - use Promise.all for async loan queries
      const formattedData = await Promise.all(payrunEmployeeSummaries.map(async (summary) => {
        const employee = summary.Employee;
        const fullName = [employee.firstName, employee.middleName, employee.lastName]
          .filter(name => name)
          .join(' ');

        // Build earnings object with all allowance types
        const earnings = {
          basic: parseFloat(summary.basic) || 0,
          customAllowance: parseFloat(summary.customAllowance) || 0,
          bonus: parseFloat(summary.bonus) || 0,
          hraMonthly: parseFloat(summary.hraMonthly) || 0,
          dearnessAllowanceMonthly: parseFloat(summary.dearnessAllowanceMonthly) || 0,
          conveyanceAllowanceMonthly: parseFloat(summary.conveyanceAllowanceMonthly) || 0,
          commission: parseFloat(summary.commission) || 0,
          childrenEducationAllowanceMonthly: parseFloat(summary.childrenEducationAllowanceMonthly) || 0,
          hostelExpenditureAllowanceMonthly: parseFloat(summary.hostelExpenditureAllowanceMonthly) || 0,
          transportAllowanceMonthly: parseFloat(summary.transportAllowanceMonthly) || 0,
          helperAllowanceMonthly: parseFloat(summary.helperAllowanceMonthly) || 0,
          travellingAllowanceMonthly: parseFloat(summary.travellingAllowanceMonthly) || 0,
          uniformAllowanceMonthly: parseFloat(summary.uniformAllowanceMonthly) || 0,
          dailyAllowanceMonthly: parseFloat(summary.dailyAllowanceMonthly) || 0,
          cityCompensatoryAllowanceMonthly: parseFloat(summary.cityCompensatoryAllowanceMonthly) || 0,
          overtimeAllowanceMonthly: parseFloat(summary.overtimeAllowanceMonthly) || 0,
          telephoneAllowanceMonthly: parseFloat(summary.telephoneAllowanceMonthly) || 0,
          fixedMedicalAllowanceMonthly: parseFloat(summary.fixedMedicalAllowanceMonthly) || 0,
          projectAllowanceMonthly: parseFloat(summary.projectAllowanceMonthly) || 0,
          foodAllowanceMonthly: parseFloat(summary.foodAllowanceMonthly) || 0,
          holidayAllowanceMonthly: parseFloat(summary.holidayAllowanceMonthly) || 0,
          entertainmentAllowanceMonthly: parseFloat(summary.entertainmentAllowanceMonthly) || 0,
          foodCouponMonthly: parseFloat(summary.foodCouponMonthly) || 0,
          giftCouponMonthly: parseFloat(summary.giftCouponMonthly) || 0,
          researchAllowanceMonthly: parseFloat(summary.researchAllowanceMonthly) || 0,
          booksAndPeriodicalsAllowanceMonthly: parseFloat(summary.booksAndPeriodicalsAllowanceMonthly) || 0,
          shiftAllowanceMonthly: parseFloat(summary.shiftAllowanceMonthly) || 0,
          fuelAllowanceMonthly: parseFloat(summary.fuelAllowanceMonthly) || 0,
          driverAllowanceMonthly: parseFloat(summary.driverAllowanceMonthly) || 0,
          leaveTravelAllowanceMonthly: parseFloat(summary.leaveTravelAllowanceMonthly) || 0,
          vehicleMaintenanceAllowanceMonthly: parseFloat(summary.vehicleMaintenanceAllowanceMonthly) || 0,
          telephoneAndInternetAllowanceMonthly: parseFloat(summary.telephoneAndInternetAllowanceMonthly) || 0,
        };

        // Build benefitsList array (SPK contributions) - always include all 3
        const totalEmployeeMonthly = parseFloat(summary.totalEmployeeMonthly) || 0;
        const totalEmployerMonthly = parseFloat(summary.totalEmployerMonthly) || 0;
        const adminFees = parseFloat(summary.admin) || 0;

        const benefitsList = [
          { label: "Employee Contribution", amount: totalEmployeeMonthly },
          { label: "Employer Contribution", amount: totalEmployerMonthly },
          { label: "Admin Fees", amount: adminFees }
        ];

        // Fetch loan deductions for this employee in this payrun
        const loanPayments = await LoanPayment.findAll({
          where: {
            payrunUuid: summary.payrunUuid,
            employeeUuid: employee.uuid,
          },
          include: [
            {
              model: Loan,
              include: [{ model: LoanName }],
            }
          ],
          transaction,
        });

        // Build deductionsList array (loans only, excluding SPK)
        const deductionsList = loanPayments.map(item => ({
          label: item.Loan?.LoanName?.name || 'Unknown Loan',
          amount: parseFloat(item.amount) || 0,
        }));

        // Fetch reimbursements for this employee in this payrun month
        const paymentDateForReimb = dayjs(summary.paymentDate);
        const startOfPayrunMonth = paymentDateForReimb.startOf("month").toDate();
        const endOfPayrunMonth = paymentDateForReimb.endOf("month").toDate();

        const dataReimbursement = await ReimbursementEmployeePortal.findAll({
          where: {
            employeeUuid: employee.uuid,
            organizationUuid,
            status: 'approve',
            claimDate: {
              [Op.between]: [startOfPayrunMonth, endOfPayrunMonth]
            }
          },
          transaction
        });

        // Build reimbursementsList array
        const reimbursementsList = dataReimbursement.map(reimbursement => ({
          label: `Reimbursements (${reimbursement.claimNumber})`,
          amount: parseFloat(reimbursement.approvedAmount) || 0,
        }));

        // Calculate total reimbursements
        const totalReimbursements = reimbursementsList.reduce((sum, item) => sum + item.amount, 0);

        // Get month string for display (e.g. "October 2025")
        const paymentDate = dayjs(summary.paymentDate);
        const monthStr = paymentDate.format('MMMM YYYY');

        return {
          uuid: summary.uuid,
          employeeUuid: employee.uuid,
          employeeId: employee.employeeId,
          employeeName: fullName,
          month: monthStr,
          paymentDate: summary.paymentDate,
          payrunUuid: summary.payrunUuid,
          paidDay: parseFloat(summary.paidDay) || 0,
          lopDays: parseInt(summary.lopDays) || 0,
          earnings: earnings,
          benefitsList: benefitsList,
          deductionsList: deductionsList,
          reimbursementsList: reimbursementsList,
          reimbursements: totalReimbursements,
          taxes: parseFloat(summary.taxes) || 0,
          deductions: parseFloat(summary.deductions) || 0,
          grossPay: parseFloat(summary.grossPay) || 0,
          netPay: parseFloat(summary.netPayMonthly) || 0,
        };
      }));

      await transaction.commit();

      return {
        success: true,
        data: formattedData,
        totalCount: formattedData.length
      };

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getEmployeeAttendanceCalendar(input, organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const { startDate, endDate, search } = input;

      const attendanceCalendarDebugEnabled = String(process.env.ATTENDANCE_CALENDAR_DEBUG || '').toLowerCase() === 'true';
      const attendanceCalendarDebugEmployeeUuid = process.env.ATTENDANCE_CALENDAR_DEBUG_EMPLOYEE_UUID;
      const attendanceCalendarDebugDates = String(process.env.ATTENDANCE_CALENDAR_DEBUG_DATES || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const shouldDebugEmployee = !attendanceCalendarDebugEmployeeUuid || attendanceCalendarDebugEmployeeUuid === uuid;
      const shouldDebugDate = (dateStr) => attendanceCalendarDebugDates.length === 0 || attendanceCalendarDebugDates.includes(dateStr);

      const debugLog = (tag, payload) => {
        if (!attendanceCalendarDebugEnabled || !shouldDebugEmployee) return;
      };

      const normalizeModeForLog = (mode) => {
        if (!mode || typeof mode !== 'string') return '';
        return mode.replace(/[-_\s]/g, '').toLowerCase();
      };

      debugLog('request', {
        organizationUuid,
        employeeUuid: uuid,
        startDate,
        endDate,
        search,
      });
      
      const dataPaySchedule = await PaySchedule.findOne({
          where: {
              organizationUuid,
          },
          transaction,
      });

      const employee = await Employee.findOne({
          where: {
              uuid,
              ...(search && { firstName: search }),
          },
          attributes: ['uuid', 'firstName', 'middleName', 'lastName', 'createdAt', 'email', 'employeeId', 'departementUuid'],
          include: [
              {
                  model: Departement,
              },
          ],
          transaction,
      });

      if (!employee) {
          await transaction.commit();
          return {};
      }

      const getEligibleShiftsForEmployee = async (employee, transaction) => {
          if (!employee?.Departement?.uuid) {
              return [];
          }
          
          try {
              const eligibleShifts = await EligibilityCriteriaShift.findAll({
                  where: {
                      departmentUuid: employee.Departement.uuid
                  },
                  include: [
                      {
                          model: Shift,
                          attributes: ['uuid', 'shiftName']
                      }
                  ],
                  transaction
              });
              
              return eligibleShifts.map(ec => ({
                  uuid: ec.shiftUuid,
                  name: ec.Shift?.shiftName,
                  eligibilityCriteriaUuid: ec.uuid
              }));
          } catch (error) {
              return [];
          }
      };

      const eligibleShifts = await getEligibleShiftsForEmployee(employee, transaction);

      const attendanceShiftData = await AttendanceAndShift.findOne({
          where: {
              organizationUuid,
          },
          include: [
              {
                  model: Shift,
                  include: [
                      {
                          model: EligibilityCriteriaShift,
                          where: {
                              departmentUuid: employee?.Departement?.uuid,
                          },
                          required: false,
                      },
                  ],
              },
              {
                  model: Attendance,
              },
          ],
          transaction,
      });

      let assignedShiftUuids = [];
      let attendanceShiftPolicies = [];
      let attendancePolicyByShiftUuid = new Map();

      const parsedStartDate = dayjs(startDate, 'DD-MMM-YYYY').startOf('day').toDate();
      const parsedEndDate = dayjs(endDate, 'DD-MMM-YYYY').endOf('day').toDate();

      debugLog('range', {
        parsedStartDate,
        parsedEndDate,
        parsedStartDateIso: dayjs(parsedStartDate).toISOString(),
        parsedEndDateIso: dayjs(parsedEndDate).toISOString(),
      });

      const employeeShiftAssignments = await ShiftEmployee.findAll({
          where: {
              employeeUuid: uuid,
              organizationUuid,
              [Op.or]: [
                  {
                      fromDate: {
                          [Op.between]: [parsedStartDate, parsedEndDate]
                      }
                  },
                  {
                      toDate: {
                          [Op.between]: [parsedStartDate, parsedEndDate]
                      }
                  },
                  {
                      [Op.and]: [
                          { fromDate: { [Op.lte]: parsedStartDate } },
                          { toDate: { [Op.gte]: parsedEndDate } }
                      ]
                  }
              ]
          },
          include: [
              {
                  model: Shift,
                  attributes: ['uuid', 'shiftName', 'fromTime', 'toTime'],
                  include: [
                      {
                          model: EligibilityCriteriaShift,
                          where: {
                              departmentUuid: employee?.Departement?.uuid,
                          },
                          required: false,
                      },
                  ],
              }
          ],
          transaction,
      });

      debugLog('shiftAssignments', {
        count: employeeShiftAssignments?.length || 0,
        sample: (employeeShiftAssignments || []).slice(0, 10).map(a => ({
          shiftUuid: a?.shiftUuid,
          fromDate: a?.fromDate,
          toDate: a?.toDate,
          shiftName: a?.Shift?.shiftName,
          fromTime: a?.Shift?.fromTime,
          toTime: a?.Shift?.toTime,
        })),
      });

      assignedShiftUuids = Array.from(
        new Set(
          (employeeShiftAssignments || [])
            .map(a => a?.shiftUuid)
            .filter(Boolean)
        )
      );

      attendanceShiftPolicies = assignedShiftUuids.length
        ? await AttendanceAndShift.findAll({
            where: {
              organizationUuid,
              shiftUuid: { [Op.in]: assignedShiftUuids },
            },
            include: [
              {
                model: Shift,
                attributes: ['uuid', 'shiftName', 'fromTime', 'toTime'],
              },
              {
                model: Attendance,
              },
            ],
            transaction,
          })
        : [];

      attendancePolicyByShiftUuid = new Map(
        (attendanceShiftPolicies || [])
          .filter(item => item?.shiftUuid)
          .map(item => [item.shiftUuid, item])
      );

      debugLog('policiesByShift', {
        assignedShiftUuids,
        policyCount: attendanceShiftPolicies?.length || 0,
        policies: (attendanceShiftPolicies || []).map(p => ({
          shiftUuid: p?.shiftUuid,
          shiftName: p?.Shift?.shiftName,
          attendanceUuid: p?.attendanceUuid,
          hoursSettingMode: p?.Attendance?.hoursSettingMode,
          hoursSettingModeNormalized: normalizeModeForLog(p?.Attendance?.hoursSettingMode),
          expectedHoursMode: p?.Attendance?.expectedHoursMode,
          fullDayHours: p?.Attendance?.fullDayHours,
          halfDayHours: p?.Attendance?.halfDayHours,
          expectedHoursPerDay: p?.Attendance?.expectedHoursPerDay,
        })),
      });

      const attendanceRecords = await sequelize.query(`
          SELECT 
              uuid,
              "employeeUuid",
              "organizationUuid",
              TO_CHAR("checkIn" AT TIME ZONE 'Asia/Brunei', 'YYYY-MM-DD HH24:MI:SS.MS') as "checkIn",
              TO_CHAR("checkOut" AT TIME ZONE 'Asia/Brunei', 'YYYY-MM-DD HH24:MI:SS.MS') as "checkOut",
              "createdAt"
          FROM "AttendanceEmployees"
          WHERE "employeeUuid" = ?
          AND DATE("checkIn" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Brunei') 
              BETWEEN ? AND ?
          ORDER BY "createdAt" ASC
      `, {
          replacements: [
              uuid,
              dayjs(parsedStartDate).format('YYYY-MM-DD'),
              dayjs(parsedEndDate).format('YYYY-MM-DD')
          ],
          type: sequelize.QueryTypes.SELECT,
          transaction
      });

      const breakEmployeeRecords = await BreakEmployee.findAll({
          where: {
              employeeUuid: uuid,
              organizationUuid,
              checkIn: {
                  [Op.not]: null
              },
              checkOut: {
                  [Op.not]: null
              },
              [Op.and]: [
                  sequelize.where(
                      sequelize.fn('DATE', sequelize.col('checkIn')),
                      {
                          [Op.between]: [
                              dayjs(parsedStartDate).format('YYYY-MM-DD'),
                              dayjs(parsedEndDate).format('YYYY-MM-DD')
                          ]
                      }
                  )
              ]
          },
          order: [['checkIn', 'ASC']],
          transaction,
      });

      const approvedRegulations = await EmployeeRegilastion.findAll({
          where: {
              employeeUuid: uuid,
              organizationUuid,
              status: 'approved',
              [Op.or]: [
                  {
                      dateFrom: {
                          [Op.between]: [parsedStartDate, parsedEndDate]
                      }
                  },
                  {
                      dateTo: {
                          [Op.between]: [parsedStartDate, parsedEndDate]
                      }
                  },
                  {
                      [Op.and]: [
                          { dateFrom: { [Op.lte]: parsedStartDate } },
                          { dateTo: { [Op.gte]: parsedEndDate } }
                      ]
                  }
              ]
          },
          include: [
              {
                  model: EmployeeRegilastionDetail,
                  required: false
              }
          ],
          transaction,
      });

      const attendanceBreaks = await AttendanceBreak.findAll({
        where: {
          organizationUuid: organizationUuid,
          isActive: true
        },
        include: [
          {
            model: AttendanceBreakApplicableShift,
            as: 'applicableShifts',
            attributes: ['uuid', 'shiftUuid'],
            include: [
              {
                model: Shift,
                attributes: ['uuid', 'shiftName']
              },
            ],
          },
          {
            model: EffectiveDayBreakPlan,
            as: 'effectiveDayBreakPlan',
            required: false
          },
        ],
        transaction
      });

      const applicableBreaksForEmployee = attendanceBreaks
        .filter(breakItem => !breakItem.effectiveDayBreakPlan)
        .filter(breakItem => {
          return breakItem.applicableShifts.some(breakShift => 
            eligibleShifts.some(employeeShift => 
              employeeShift.uuid === breakShift.shiftUuid
            )
          );
        });

      const approvedLeaves = await LeaveEmployee.findAll({
          where: {
              employeeUuid: uuid,
              organizationUuid,
              status: 'approved',
              [Op.or]: [
                  {
                      dateFrom: {
                          [Op.between]: [parsedStartDate, parsedEndDate]
                      }
                  },
                  {
                      dateTo: {
                          [Op.between]: [parsedStartDate, parsedEndDate]
                      }
                  },
                  {
                      [Op.and]: [
                          { dateFrom: { [Op.lte]: parsedStartDate } },
                          { dateTo: { [Op.gte]: parsedEndDate } }
                      ]
                  }
              ]
          },
          include: [
              {
                  model: LeaveTypes,
                  attributes: ['uuid', 'leaveName', 'selectType', 'code', 'description']
              }
          ],
          transaction,
      });

      const dataHoliday = await LeaveTypeHoliday.findAll({
          where: {
              organizationUuid,
              [Op.or]: [
                  {
                      startDate: {
                          [Op.between]: [parsedStartDate, parsedEndDate]
                      }
                  },
                  {
                      endDate: {
                          [Op.between]: [parsedStartDate, parsedEndDate]
                      }
                  },
                  {
                      [Op.and]: [
                          { startDate: { [Op.lte]: parsedStartDate } },
                          { endDate: { [Op.gte]: parsedEndDate } }
                      ]
                  }
              ],
              isActive: true
          },
          include: [
              {
                  model: LeaveTypeHolidayApplicableFor,
                  as: 'applicableFor',
                  required: false
              }
          ],
          transaction,
      });

      const isEmployeeEligibleForHoliday = (holiday, employee, eligibleShifts) => {
          if (!holiday.applicableFor || holiday.applicableFor.length === 0) {
              return false;
          }
          
          const hasValidCriteria = holiday.applicableFor.some(criteria => {
              return (criteria.shiftUuid && criteria.shiftUuid.trim() !== '') ||
                    (criteria.cityId && criteria.cityId !== null) ||
                    (criteria.departmentUuid && criteria.departmentUuid.trim() !== '');
          });
          
          if (!hasValidCriteria) {
              return false;
          }
          
          return holiday.applicableFor.some(criteria => {
              switch (criteria.field) {
                  case 'Shift':
                      if (!criteria.shiftUuid || criteria.shiftUuid.trim() === '') {
                          return false;
                      }
                      return eligibleShifts.some(shift => shift.uuid === criteria.shiftUuid);
                      
                  case 'Department':
                  case 'Departments':
                      if (!criteria.departmentUuid || criteria.departmentUuid.trim() === '') {
                          return false;
                      }
                      return criteria.departmentUuid === employee?.Departement?.uuid;
                      
                  case 'City':
                  case 'Cities':
                      if (!criteria.cityId || criteria.cityId === null) {
                          return false;
                      }
                      return true;
                      
                  default:
                      return false;
              }
          });
      };

      const applicableHolidays = dataHoliday.filter(holiday => 
          isEmployeeEligibleForHoliday(holiday, employee, eligibleShifts)
      );

      const getShiftForDate = (dateStr, shiftAssignments) => { 
        if (!dateStr || !shiftAssignments || shiftAssignments.length === 0) {
            return null;
        }
        
        const targetDate = dayjs(dateStr, 'YYYY-MM-DD');
        if (!targetDate.isValid()) {
            return null;
        }
        
        const activeShift = shiftAssignments.find((assignment) => {
            if (!assignment.fromDate || !assignment.toDate) {
              return false;
            }
            const fromDate = dayjs(assignment.fromDate).startOf('day');
            const toDate = dayjs(assignment.toDate).endOf('day');
            
            if (!fromDate.isValid() || !toDate.isValid()) {
                return false;
            }
            
            const isAfterOrSame = targetDate.isAfter(fromDate, 'day') || targetDate.isSame(fromDate, 'day');
            const isBeforeOrSame = targetDate.isBefore(toDate, 'day') || targetDate.isSame(toDate, 'day');
            const result = isAfterOrSame && isBeforeOrSame;
            return result;
        });
        
        return activeShift ? {
            shiftUuid: activeShift.shiftUuid,
            shiftName: activeShift.Shift?.shiftName,
            fromTime: activeShift.Shift?.fromTime,
            toTime: activeShift.Shift?.toTime,
            assignmentUuid: activeShift.uuid,
            reason: activeShift.reason
        } : null;
      };

      const regulationDetailsDates = new Map();
      approvedRegulations.forEach((regulation) => {
          if (regulation.EmployeeRegilastionDetails && regulation.EmployeeRegilastionDetails.length > 0) {
              regulation.EmployeeRegilastionDetails.forEach((detail) => {
                  let detailDate;
                  let fullCheckInDateTime;
                  let fullCheckOutDateTime;
                  
                  if (detail.actualCheckIn && detail.actualCheckOut) {
                      if (typeof detail.actualCheckIn === 'string' && detail.actualCheckIn.match(/^\d{2}:\d{2}:\d{2}$/)) {
                          const regulationDate = dayjs(regulation.dateFrom).format('YYYY-MM-DD');
                          fullCheckInDateTime = dayjs(`${regulationDate} ${detail.actualCheckIn}`);
                          fullCheckOutDateTime = dayjs(`${regulationDate} ${detail.actualCheckOut}`);
                          detailDate = regulationDate;
                      } else {
                          fullCheckInDateTime = dayjs(detail.actualCheckIn);
                          fullCheckOutDateTime = dayjs(detail.actualCheckOut);
                          detailDate = fullCheckInDateTime.format('YYYY-MM-DD');
                      }
                      
                      const regulationMinutes = fullCheckOutDateTime.diff(fullCheckInDateTime, 'minute');
                      const regulationHours = regulationMinutes / 60;
                      if (regulationMinutes > 0) {
                          if (!regulationDetailsDates.has(detailDate)) {
                              regulationDetailsDates.set(detailDate, []);
                          }
                          
                          regulationDetailsDates.get(detailDate).push({
                              regulationUuid: regulation.uuid,
                              detailUuid: detail.uuid,
                              actualCheckIn: fullCheckInDateTime.toDate(),
                              actualCheckOut: fullCheckOutDateTime.toDate(),
                              hoursWorked: regulationHours,
                              minutes: regulationMinutes
                          });
                      }
                  } 
              });
          }
      });

      const leaveDates = new Map();
      approvedLeaves.forEach(leave => {
          let currentLeaveDate = dayjs(leave.dateFrom);
          const endLeaveDate = dayjs(leave.dateTo);
          
          while (currentLeaveDate.isBefore(endLeaveDate) || currentLeaveDate.isSame(endLeaveDate, 'day')) {
              const leaveDateStr = currentLeaveDate.format('YYYY-MM-DD');
              leaveDates.set(leaveDateStr, {
                  uuid: leave.uuid,
                  leaveTypeName: leave?.LeaveType?.leaveName || 'Leave',
                  selectType: leave.LeaveTypes?.selectType || 'paid',
                  code: leave.LeaveTypes?.code || '',
                  description: leave.LeaveTypes?.description || '',
                  reason: leave.reason,
                  dayCount: leave.dayCount,
                  dateFrom: leave.dateFrom,
                  dateTo: leave.dateTo,
                  status: leave.status,
                  leaveTypeUuid: leave.leaveUuid,
                  isPaidLeave: leave.LeaveTypes?.selectType === 'paid',
                  createdAt: leave.createdAt,
                  updatedAt: leave.updatedAt
              });
              currentLeaveDate = currentLeaveDate.add(1, 'day');
          }
      });

      const holidayDates = new Map();
      applicableHolidays.forEach(holiday => {
          let currentHolidayDate = dayjs(holiday.startDate);
          const endHolidayDate = dayjs(holiday.endDate);
          
          while (currentHolidayDate.isBefore(endHolidayDate) || currentHolidayDate.isSame(endHolidayDate, 'day')) {
              const holidayDateStr = currentHolidayDate.format('YYYY-MM-DD');
              holidayDates.set(holidayDateStr, {
                  uuid: holiday.uuid,
                  name: holiday.name,
                  classification: holiday.classification,
                  description: holiday.description,
                  startDate: holiday.startDate,
                  endDate: holiday.endDate,
                  isEligible: true,
                  applicableFor: holiday.applicableFor || [],
                  eligibilityDetails: {
                      shiftBased: holiday.applicableFor?.some(criteria => 
                          criteria.field === 'Shift' && criteria.shiftUuid && criteria.shiftUuid.trim() !== ''
                      ) || false,
                      departmentBased: holiday.applicableFor?.some(criteria => 
                          (criteria.field === 'Department' || criteria.field === 'Departments') &&
                          criteria.departmentUuid && criteria.departmentUuid.trim() !== ''
                      ) || false,
                      universalHoliday: false
                  }
              });
              currentHolidayDate = currentHolidayDate.add(1, 'day');
          }
      });

      const calculateTotalHours = (attendanceRecords) => {
          if (!attendanceRecords || attendanceRecords.length === 0) return 0;
          
          let totalMinutes = 0;
          attendanceRecords.forEach(record => {
              if (record.checkIn && record.checkOut) {
                  const checkInTime = dayjs(record.checkIn);
                  const checkOutTime = dayjs(record.checkOut);
                  const minutesWorked = checkOutTime.diff(checkInTime, 'minute');
                  totalMinutes += minutesWorked;
              }
          });
          
          return totalMinutes / 60;
      };

      const getEmployeeBreakPolicy = (applicableBreaksForEmployee) => {
        if (!applicableBreaksForEmployee || applicableBreaksForEmployee.length === 0) {
          return null;
        }
        
        const breakPolicy = applicableBreaksForEmployee[0];
        
        return {
          uuid: breakPolicy.uuid,
          name: breakPolicy.name,
          type: breakPolicy.type,
          fromTime: breakPolicy.fromTime,
          toTime: breakPolicy.toTime,
          color: breakPolicy.color,
          icon: breakPolicy.icon
        };
      };

      const calculateBreakHoursFromUsage = (breakRecords) => {
          if (!breakRecords || breakRecords.length === 0) return 0;
          
          let totalBreakMinutes = 0;
          
          breakRecords.forEach(record => {
              if (record.checkIn && record.checkOut) {
                  const checkInTime = dayjs(record.checkIn);
                  const checkOutTime = dayjs(record.checkOut);
                  
                  if (checkOutTime.isAfter(checkInTime)) {
                      const breakMinutes = checkOutTime.diff(checkInTime, 'minute');
                      totalBreakMinutes += breakMinutes;
                  }
              }
          });
          
          return totalBreakMinutes / 60;
      };

      const calculateNetWorkingHours = (
          attendanceRecords, 
          regulationDetails = [], 
          paidBreakHours = 0,
          unpaidBreakHours = 0
      ) => {
          let totalMinutes = 0;
          
          if (attendanceRecords && attendanceRecords.length > 0) {
              attendanceRecords.forEach((record) => {
                  if (record.checkIn && record.checkOut) {
                      const checkInTime = dayjs(record.checkIn);
                      const checkOutTime = dayjs(record.checkOut);
                      const minutesWorked = checkOutTime.diff(checkInTime, 'minute');
                      totalMinutes += minutesWorked;
                  }
              });
          }
          
          if (regulationDetails && regulationDetails.length > 0) {
              regulationDetails.forEach((detail) => {
                  totalMinutes += detail.minutes;
              });
          }
          
          totalMinutes += (paidBreakHours * 60);
          totalMinutes -= (unpaidBreakHours * 60);
          totalMinutes = Math.max(0, totalMinutes);
          
          const totalHours = totalMinutes / 60;
          return totalHours;
      };

      const timeStringToHours = (timeString) => {
          if (!timeString) return 0;
          const [hours, minutes, seconds] = timeString.split(':').map(Number);
          return hours + (minutes / 60) + ((seconds || 0) / 3600);
      };

      const getAttendanceThresholds = (attendanceShiftData, specificShift = null) => {
          const attendance = attendanceShiftData?.Attendance;
          const shift = specificShift || attendanceShiftData?.Shift;
          
          let thresholds = { fullDayHours: 8, halfDayHours: 4 };

          const normalizeMode = (mode) => {
            if (!mode || typeof mode !== 'string') return '';
            return mode.replace(/[-_\s]/g, '').toLowerCase();
          };

          const normalizedHoursSettingMode = normalizeMode(attendance?.hoursSettingMode);
          
          // Check hoursSettingMode first: "setManually" or "shiftHours"
          if (normalizedHoursSettingMode === "shifthours" && shift?.fromTime && shift?.toTime) {
            // Shift hours mode: calculate from shift times
            const startTime = dayjs(`2000-01-01 ${shift.fromTime}`);
            const endTime = dayjs(`2000-01-01 ${shift.toTime}`);
            const fullDayMinutes = endTime.diff(startTime, 'minute');
            const fullDayHours = fullDayMinutes / 60;
            const halfDayHours = fullDayHours / 2;
            
            thresholds = { fullDayHours, halfDayHours };
          } else if (normalizedHoursSettingMode === "setmanually") {
            // Set manually mode: check expectedHoursMode (strict or lenient)
            if (attendance?.expectedHoursMode === "strict") {
              // Strict mode: use fullDayHours and halfDayHours directly
              if (attendance?.fullDayHours && attendance?.halfDayHours) {
                const fullDayHours = timeStringToHours(attendance.fullDayHours);
                const halfDayHours = timeStringToHours(attendance.halfDayHours);
                thresholds = { fullDayHours, halfDayHours };
              }
            } else if (attendance?.expectedHoursMode === "lenient") {
              // Lenient mode: use expectedHoursPerDay, half day = expectedHoursPerDay / 2
              if (attendance?.expectedHoursPerDay) {
                const fullDayHours = timeStringToHours(attendance.expectedHoursPerDay);
                const halfDayHours = fullDayHours / 2;
                thresholds = { fullDayHours, halfDayHours };
              }
            }
          } else if (attendance?.fullDayHours && attendance?.halfDayHours) {
            // Fallback: use fullDayHours and halfDayHours if available
            const fullDayHours = timeStringToHours(attendance.fullDayHours);
            const halfDayHours = timeStringToHours(attendance.halfDayHours);
            thresholds = { fullDayHours, halfDayHours };
          }
          
          if (!Number.isFinite(thresholds.fullDayHours) || !Number.isFinite(thresholds.halfDayHours)) {
              thresholds = { fullDayHours: 8, halfDayHours: 4 };
          }
          
          return thresholds;
      };

      const determineAttendanceStatus = (
          workedHours, 
          thresholds, 
          dateStr, 
          hasRegulation = false, 
          hasBreak = false
      ) => {
          const safeThresholds = {
              fullDayHours: Number.isFinite(thresholds?.fullDayHours) ? thresholds.fullDayHours : 8,
              halfDayHours: Number.isFinite(thresholds?.halfDayHours) ? thresholds.halfDayHours : 4
          };
          
          let statusModifiers = [];
          if (hasRegulation) statusModifiers.push('Regulation');
          if (hasBreak) statusModifiers.push('Break');
          const modifierString = statusModifiers.length > 0 ? ` (with ${statusModifiers.join(' & ')})` : '';
          
          let result;
          if (workedHours >= safeThresholds.fullDayHours) {
              result = { 
                  status: 'present', 
                  type: `Present${modifierString}` 
              };
          } else if (workedHours >= safeThresholds.halfDayHours && workedHours < safeThresholds.fullDayHours) {
              result = { 
                  status: 'half-day', 
                  type: `0.5 day Present, 0.5 day Absent${modifierString}` 
              };
          } else {
              result = { 
                  status: 'absent', 
                  type: `Absent${modifierString}` 
              };
          }
          
          return result;
      };

      const isNonWorkingDay = (date, paySchedule) => {
          if (!paySchedule || !paySchedule.workDays || paySchedule.workDays.length === 0) {
              const dayOfWeek = dayjs(date, 'YYYY-MM-DD').day();
              return dayOfWeek === 0 || dayOfWeek === 6;
          }

          const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
          const dayOfWeek = dayjs(date, 'YYYY-MM-DD').day();
          const dayName = dayNames[dayOfWeek];
          
          return !paySchedule.workDays.includes(dayName);
      };

      const groupAttendanceByDate = (attendanceRecords) => {
          const grouped = {};
          attendanceRecords.forEach(record => {
              if (!record.checkIn) return;
              
              let date;
              if (typeof record.checkIn === 'string') {
                  date = record.checkIn.substring(0, 10);
              } else {
                  date = dayjs(record.checkIn).format('YYYY-MM-DD');
              }
              
              if (!grouped[date]) {
                  grouped[date] = [];
              }
              grouped[date].push(record);
          });
          return grouped;
      };

      const groupBreaksByDate = (breakRecords) => {
          const grouped = {};
          breakRecords.forEach(record => {
              if (!record.checkIn) return;
              
              let date;
              if (typeof record.checkIn === 'string') {
                  date = record.checkIn.substring(0, 10);
              } else {
                  date = dayjs(record.checkIn).format('YYYY-MM-DD');
              }
              
              if (!grouped[date]) {
                  grouped[date] = [];
              }
              grouped[date].push(record);
          });
          return grouped;
      };

      const convertDecimalToHHMM = (decimalHours) => {
          const hours = Math.floor(decimalHours);
          const minutes = Math.round((decimalHours - hours) * 60);
          return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      };

      const attendanceByDate = groupAttendanceByDate(attendanceRecords);
      const breaksByDate = groupBreaksByDate(breakEmployeeRecords);
      const start = dayjs(startDate, 'DD-MMM-YYYY');
      const end = dayjs(endDate, 'DD-MMM-YYYY');
      const attendanceData = {};

      let current = start;
      while (current.isBefore(end) || current.isSame(end, 'day')) {
        const dateStr = current.format('YYYY-MM-DD');
        
        const shiftForDate = getShiftForDate(dateStr, employeeShiftAssignments);
        const employeeBreakPolicy = getEmployeeBreakPolicy(applicableBreaksForEmployee);

        if (attendanceCalendarDebugEnabled && shouldDebugEmployee && shouldDebugDate(dateStr)) {
          debugLog('dateContext', {
            dateStr,
            hasShiftForDate: !!shiftForDate,
            shiftForDate,
            attendanceRecordCount: attendanceByDate[dateStr]?.length || 0,
            breakRecordCount: breaksByDate[dateStr]?.length || 0,
            hasRegulationRecords: regulationDetailsDates.has(dateStr),
            employeeBreakPolicy: employeeBreakPolicy ? {
              uuid: employeeBreakPolicy.uuid,
              name: employeeBreakPolicy.name,
              type: employeeBreakPolicy.type,
            } : null,
          });
        }
        
        if (leaveDates.has(dateStr)) {
          const leaveInfo = leaveDates.get(dateStr);
          const isPaidLeave = leaveInfo.selectType === 'paid';
          const leaveStatus = isPaidLeave ? 'paid-leave' : 'unpaid-leave';
          const leaveTypeDisplay = isPaidLeave ? 'Paid Leave' : 'Unpaid Leave';
          
          attendanceData[dateStr] = { 
            status: leaveStatus, 
            type: `${leaveInfo.leaveTypeName} - ${leaveTypeDisplay}`,
            isLeave: true,
            hasShiftAssignment: !!shiftForDate,
            shiftInfo: shiftForDate,
            leaveDetails: {
              uuid: leaveInfo.uuid,
              leaveTypeName: leaveInfo.leaveTypeName,
              selectType: leaveInfo.selectType,
              code: leaveInfo.code,
              description: leaveInfo.description,
              reason: leaveInfo.reason,
              dayCount: leaveInfo.dayCount,
              dateFrom: leaveInfo.dateFrom,
              dateTo: leaveInfo.dateTo,
              status: leaveInfo.status,
              leaveTypeUuid: leaveInfo.leaveTypeUuid,
              isPaidLeave: isPaidLeave,
              createdAt: leaveInfo.createdAt,
              updatedAt: leaveInfo.updatedAt
            }
          };
        }
        else if (isNonWorkingDay(dateStr, dataPaySchedule)) {
          attendanceData[dateStr] = { 
            status: 'weekend', 
            type: 'Weekend',
            hasShiftAssignment: !!shiftForDate,
            shiftInfo: shiftForDate
          };
        } 
        else if (holidayDates.has(dateStr)) {
          const holidayInfo = holidayDates.get(dateStr);
          attendanceData[dateStr] = { 
            status: 'holiday', 
            type: `Holiday - ${holidayInfo.name}`,
            isHoliday: true,
            hasShiftAssignment: !!shiftForDate,
            shiftInfo: shiftForDate,
            holidayDetails: {
              uuid: holidayInfo.uuid,
              name: holidayInfo.name,
              classification: holidayInfo.classification,
              description: holidayInfo.description,
              startDate: holidayInfo.startDate,
              endDate: holidayInfo.endDate,
              eligibilityDetails: holidayInfo.eligibilityDetails
            }
          };
        } 
        else if (attendanceByDate[dateStr] || regulationDetailsDates.has(dateStr)) {
          const dayAttendance = attendanceByDate[dateStr] || [];
          const dayRegulationDetails = regulationDetailsDates.get(dateStr) || [];
          const dayBreakRecords = breaksByDate[dateStr] || [];
          
          if (!shiftForDate) {
            let paidBreakHours = 0;
            let unpaidBreakHours = 0;
            
            dayBreakRecords.forEach(record => {
              const breakDuration = dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute') / 60;
              if (record.type === 'paid') {
                paidBreakHours += breakDuration;
              } else {
                unpaidBreakHours += breakDuration;
              }
            });
            
            attendanceData[dateStr] = {
              status: 'no-shift-assigned',
              type: 'No Shift Assigned',
              hasAttendanceData: dayAttendance.length > 0,
              hasRegulationData: dayRegulationDetails.length > 0,
              hasBreakData: dayBreakRecords.length > 0,
              attendanceHours: calculateTotalHours(dayAttendance),
              regulationHours: dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0),
              paidBreakHours: paidBreakHours,
              unpaidBreakHours: unpaidBreakHours,
              note: 'Cannot determine attendance status without shift assignment',
              
              totalWorkingHours: calculateTotalHours(dayAttendance) + 
                              dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0),
              
              checkInOutRecords: dayAttendance.map(record => {
                const hoursWorkedDecimal = record.checkIn && record.checkOut 
                  ? dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute') / 60
                  : 0;
                
                return {
                  uuid: record.uuid,
                  checkIn: record.checkIn,
                  checkOut: record.checkOut,
                  hoursWorked: convertDecimalToHHMM(hoursWorkedDecimal)
                };
              })
            };
          } else {
            const breakHoursUsed = calculateBreakHoursFromUsage(dayBreakRecords);
            
            let paidBreakHours = 0;
            let unpaidBreakHours = 0;

            dayBreakRecords.forEach(record => {
              const breakDuration = dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute') / 60;
              if (record.type === 'paid') {
                paidBreakHours += breakDuration;
              } else {
                unpaidBreakHours += breakDuration;
              }
            });
            
            const netWorkingHours = calculateNetWorkingHours(
              dayAttendance, 
              dayRegulationDetails, 
              paidBreakHours,
              unpaidBreakHours
            );
            
            const hasRegulation = dayRegulationDetails.length > 0;
            const hasBreak = breakHoursUsed > 0;
            
            const attendanceShiftDataForDate = shiftForDate?.shiftUuid
              ? (attendancePolicyByShiftUuid.get(shiftForDate.shiftUuid) || attendanceShiftData)
              : attendanceShiftData;

            if (attendanceCalendarDebugEnabled && shouldDebugEmployee && shouldDebugDate(dateStr)) {
              debugLog('policyPick', {
                dateStr,
                shiftUuid: shiftForDate?.shiftUuid,
                pickedPolicyShiftUuid: attendanceShiftDataForDate?.shiftUuid,
                hoursSettingMode: attendanceShiftDataForDate?.Attendance?.hoursSettingMode,
                hoursSettingModeNormalized: normalizeModeForLog(attendanceShiftDataForDate?.Attendance?.hoursSettingMode),
                expectedHoursMode: attendanceShiftDataForDate?.Attendance?.expectedHoursMode,
              });
            }

            const thresholds = getAttendanceThresholds(attendanceShiftDataForDate, shiftForDate);

            if (attendanceCalendarDebugEnabled && shouldDebugEmployee && shouldDebugDate(dateStr)) {
              debugLog('thresholds', {
                dateStr,
                shiftUuid: shiftForDate?.shiftUuid,
                thresholds,
                grossAttendanceHours: calculateTotalHours(dayAttendance),
                regulationHours: dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0),
                paidBreakHours,
                unpaidBreakHours,
                netWorkingHours,
              });
            }
            const attendanceStatus = determineAttendanceStatus(
              netWorkingHours, 
              thresholds, 
              dateStr, 
              hasRegulation, 
              hasBreak
            );
            
            if (hasRegulation) {
              attendanceStatus.regulationDetails = dayRegulationDetails.map(detail => ({
                regulationUuid: detail.regulationUuid,
                detailUuid: detail.detailUuid,
                actualCheckIn: detail.actualCheckIn,
                actualCheckOut: detail.actualCheckOut,
                hoursWorked: detail.hoursWorked
              }));
            }

            if (hasBreak && employeeBreakPolicy) {
              attendanceStatus.breakDetails = {
                policyUuid: employeeBreakPolicy.uuid,
                policyName: employeeBreakPolicy.name,
                policyType: employeeBreakPolicy.type,
                policyFromTime: employeeBreakPolicy.fromTime,
                policyToTime: employeeBreakPolicy.toTime,
                policyColor: employeeBreakPolicy.color,
                policyIcon: employeeBreakPolicy.icon,
                actualUsage: dayBreakRecords.map(record => ({
                  breakEmployeeUuid: record.uuid,
                  checkIn: record.checkIn,
                  checkOut: record.checkOut,
                  type: record.type,
                  breakDuration: dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute'),
                  breakHours: dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute') / 60
                })),
                totalBreakHours: breakHoursUsed,
                paidBreakHours: paidBreakHours,
                unpaidBreakHours: unpaidBreakHours,
              };
            }

            attendanceStatus.shiftInfo = shiftForDate;
            attendanceStatus.thresholds = thresholds;
            
            attendanceStatus.hoursBreakdown = {
              grossAttendanceHours: calculateTotalHours(dayAttendance),
              regulationHours: dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0),
              paidBreakHours: paidBreakHours,
              unpaidBreakHours: unpaidBreakHours,
              netWorkingHours: netWorkingHours,
              calculation: `(${calculateTotalHours(dayAttendance)} + ${dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0)} + ${paidBreakHours} - ${unpaidBreakHours}) = ${netWorkingHours}`
            };
            
            attendanceStatus.totalWorkingHours = netWorkingHours;
            
            attendanceStatus.checkInOutRecords = dayAttendance.map(record => {
              const hoursWorkedDecimal = record.checkIn && record.checkOut 
                ? dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute') / 60
                : 0;
              
              return {
                uuid: record.uuid,
                checkIn: record.checkIn,
                checkOut: record.checkOut,
                hoursWorked: convertDecimalToHHMM(hoursWorkedDecimal)
              };
            });

            attendanceStatus.breakRecords = dayBreakRecords.map(record => {
              const breakDurationMinutes = dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute');
              const breakDurationHours = breakDurationMinutes / 60;

              return {
                uuid: record.uuid,
                checkIn: record.checkIn,
                checkOut: record.checkOut,
                breakDuration: convertDecimalToHHMM(breakDurationHours),
                breakDurationMinutes: breakDurationMinutes,
                type: record.type,
                policyName: employeeBreakPolicy?.name
              };
            });

            attendanceData[dateStr] = attendanceStatus;
          }
        } 
        else {
          if (!shiftForDate) {
            attendanceData[dateStr] = { 
              status: 'no-shift-assigned', 
              type: 'No Shift Assigned',
              note: 'Employee has no shift assignment for this date'
            };
          } else {
            attendanceData[dateStr] = { 
              status: 'absent', 
              type: 'Absent',
              shiftInfo: shiftForDate,
              note: 'Employee has shift assignment but no attendance data'
            };
          }
        }
        
        current = current.add(1, 'day');
      }

      await transaction.commit();
      return attendanceData;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteReport(input, organizationUuid, uuid, type, attendanceUuid, auth) {
    let transaction;
    try {
      // ✅ Validate input
      if (!attendanceUuid || !type) {
        throw new Throw()
          .customCode(400)
          .customMessage("attendanceUuid and type are required")
          .build();
      }

      // ✅ Permission check
      const hasPermission = await MiddlewareAuth.checkPermission(
        auth.roleUuid,
        'Attendance',
        'Edit'
      );

      if (!hasPermission) {
        throw new Throw()
          .customCode(401)
          .customMessage("Unauthorized to edit attendance")
          .build();
      }

      transaction = await sequelize.transaction();

      // ✅ Map type ke model
      let model;
      let modelName;

      if (type === "attendance") {
        model = AttendanceEmployee;
        modelName = "Attendance";
      } else if (type === "break") {
        model = BreakEmployee;
        modelName = "Break";
      } else if (type === "regulation") {
        model = EmployeeRegilastion;
        modelName = "Regulation";
      } else {
        throw new Throw()
          .customCode(400)
          .customMessage(`Invalid type. Must be 'attendance', 'break', or 'regulation'`)
          .build();
      }

      // ✅ Check record exists
      const record = await model.findOne({
        where: {
          uuid: attendanceUuid,
          organizationUuid
        },
        transaction
      });

      if (!record) {
        throw new Throw()
          .customCode(404)
          .customMessage(`${modelName} record not found`)
          .build();
      }

      // ✅ CASCADE delete untuk regulation (destroy details juga)
      if (type === "regulation") {
        await EmployeeRegilastionDetail.destroy({
          where: {
            employeeRegilastionUuid: attendanceUuid,
            organizationUuid
          },
          transaction
        });
      }

      // ✅ Main delete
      await model.destroy({
        where: {
          uuid: attendanceUuid,
          organizationUuid
        },
        transaction
      });

      await transaction.commit();

      return `${modelName} deleted successfully`;

    } catch (error) {
      // ✅ FIX: Check transaction status sebelum rollback
      if (transaction && !transaction.finished) {
        await transaction.rollback();
      }

      if (error instanceof Throw) {
        throw error;
      }

      // ✅ Handle Sequelize errors
      if (error.name === 'SequelizeValidationError') {
        throw new Throw()
          .customCode(400)
          .customMessage(`Validation error: ${error.errors.map(e => e.message).join(', ')}`)
          .build();
      }

      if (error.name === 'SequelizeForeignKeyConstraintError') {
        throw new Throw()
          .customCode(400)
          .customMessage("Cannot delete: related records exist")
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
        .customMessage(`Failed to delete ${type}: ${error.message}`)
        .build();
    }
  }

  // Dashboard Data Service
  static async getDashboardData(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const { startDate, endDate } = input;
      
      // 1. Get Employee Statistics by citizenCategory and status
      const employees = await Employee.findAll({
        where: { organizationUuid },
        attributes: ['uuid', 'citizenCategory', 'status'],
        transaction
      });
      
      const totalEmployees = employees.length;
      const citizenCount = employees.filter(e => e.citizenCategory === 'Brunei Citizen').length;
      const permanentCount = employees.filter(e => e.citizenCategory === 'Permanent').length;
      const foreignCount = employees.filter(e => e.citizenCategory === 'Foreigner').length;
      
      // Count active and inactive employees
      const activeCount = employees.filter(e => e.status === 'active').length;
      const inactiveCount = employees.filter(e => e.status === 'inactive').length;
      
      // 2. Get Advance Data from PayrunEmployeeSummaries (filtered by period)
      let payrunWhereClause = { organizationUuid };
      if (startDate || endDate) {
        payrunWhereClause.paymentDate = {};
        if (startDate) {
          payrunWhereClause.paymentDate[Op.gte] = dayjs(startDate).startOf('day').toDate();
        }
        if (endDate) {
          payrunWhereClause.paymentDate[Op.lte] = dayjs(endDate).endOf('day').toDate();
        }
      }
      
      const payrunSummaries = await PayrunEmployeeSummary.findAll({
        where: payrunWhereClause,
        attributes: ['basic', 'admin', 'totalEmployeeMonthly', 'totalEmployerMonthly'],
        transaction
      });
      
      // Advance: Salary = sum(basic), SPK = sum(admin + totalEmployeeMonthly + totalEmployerMonthly)
      const advanceSalary = payrunSummaries.reduce((sum, s) => sum + (parseFloat(s.basic) || 0), 0);
      const advanceSpk = payrunSummaries.reduce((sum, s) => {
        return sum + (parseFloat(s.admin) || 0) + 
               (parseFloat(s.totalEmployeeMonthly) || 0) + 
               (parseFloat(s.totalEmployerMonthly) || 0);
      }, 0);
      
      // 3. Get Deduction Data from Loans (grouped by isSalaryAdvance)
      const loans = await Loan.findAll({
        where: { organizationUuid },
        include: [{ model: LoanName, attributes: ['name', 'isAdvanceSalary'] }],
        attributes: ['uuid', 'loanAmount', 'amountRepaid', 'isSalaryAdvance', 'loanNameUuid'],
        transaction
      });
      
      // Calculate remaining loan amounts
      const regularLoans = loans.filter(l => !l.isSalaryAdvance && !l.LoanName?.isAdvanceSalary);
      const advanceSalaryLoans = loans.filter(l => l.isSalaryAdvance || l.LoanName?.isAdvanceSalary);
      
      const deductionLoan = regularLoans.reduce((sum, l) => {
        const remaining = (parseFloat(l.loanAmount) || 0) - (parseFloat(l.amountRepaid) || 0);
        return sum + Math.max(0, remaining);
      }, 0);
      
      const deductionAdvanceSalary = advanceSalaryLoans.reduce((sum, l) => {
        const repaid = Math.max(0, parseFloat(l.amountRepaid) || 0);
        const remaining = Math.max(0, (parseFloat(l.loanAmount) || 0) - repaid);
        return sum + remaining;
      }, 0);
      
      // 4. Get Loan breakdown by LoanName for Pie Charts
      const loansByType = {};
      regularLoans.forEach(loan => {
        const loanName = loan.LoanName?.name || 'Other';
        if (!loansByType[loanName]) {
          loansByType[loanName] = { value: 0, paid: 0, pending: 0 };
        }
        const repaid = Math.max(0, parseFloat(loan.amountRepaid) || 0);
        const remaining = Math.max(0, (parseFloat(loan.loanAmount) || 0) - repaid);
        loansByType[loanName].value += remaining;
        loansByType[loanName].pending += remaining;
        loansByType[loanName].paid += repaid;
      });
      
      const advanceSalaryByType = {};
      advanceSalaryLoans.forEach(loan => {
        const loanName = loan.LoanName?.name || 'Other';
        if (!advanceSalaryByType[loanName]) {
          advanceSalaryByType[loanName] = { value: 0, paid: 0, pending: 0 };
        }
        const repaid = Math.max(0, parseFloat(loan.amountRepaid) || 0);
        const remaining = Math.max(0, (parseFloat(loan.loanAmount) || 0) - repaid);
        advanceSalaryByType[loanName].value += remaining;
        advanceSalaryByType[loanName].pending += remaining;
        advanceSalaryByType[loanName].paid += repaid;
      });
      
      // Convert to array format for pie charts
      const pieColors = ['#5fe6c2', '#ffb85c', '#75b6ff', '#fbbf24', '#a78bfa', '#f87171', '#34d399'];
      
      const loanPieData = Object.entries(loansByType).map(([name, data], index) => ({
        name,
        value: data.value,
        color: pieColors[index % pieColors.length],
        paid: data.paid,
        pending: data.pending
      }));
      
      const advanceSalaryPieData = Object.entries(advanceSalaryByType).map(([name, data], index) => ({
        name,
        value: data.value,
        color: pieColors[index % pieColors.length],
        paid: data.paid,
        pending: data.pending
      }));

      // 5. Get Notification Data
      // Reimbursements with status 'submitted'
      const reimbursements = await ReimbursementEmployeePortal.findAll({
        where: { 
          organizationUuid,
          status: 'submitted'
        },
        include: [{
          model: Employee,
          attributes: ['firstName']
        }],
        transaction
      });
      // const reimbursementInitials = reimbursements
      //   .map(r => r.Employee?.firstName?.charAt(0)?.toUpperCase())
      //   .filter(Boolean);
      const reimbursementInitials = reimbursements
        .map(r => r.Employee?.firstName)
        .filter(Boolean);

      // Leave with status 'pending'
      const leaves = await LeaveEmployee.findAll({
        where: { 
          organizationUuid,
          status: 'pending'
        },
        include: [{
          model: Employee,
          attributes: ['firstName']
        }],
        transaction
      });
      // const leaveInitials = leaves
      //   .map(l => l.Employee?.firstName?.charAt(0)?.toUpperCase())
      //   .filter(Boolean);
      const leaveInitials = leaves
        .map(l => l.Employee?.firstName)
        .filter(Boolean);

      // Regularization with status 'pending'
      const regularizations = await EmployeeRegilastion.findAll({
        where: { 
          organizationUuid,
          status: 'pending'
        },
        include: [{
          model: Employee,
          attributes: ['firstName']
        }],
        transaction
      });
      // const regularizationInitials = regularizations
      //   .map(r => r.Employee?.firstName?.charAt(0)?.toUpperCase())
      //   .filter(Boolean);
      const regularizationInitials = regularizations
        .map(r => r.Employee?.firstName)
        .filter(Boolean);

      const chartData = [];
      if (startDate && endDate) {
        const start = dayjs(startDate);
        const end = dayjs(endDate);
        let current = start.startOf('month');

        const payrunSummariesWithDate = await PayrunEmployeeSummary.findAll({
          where: payrunWhereClause,
          attributes: ['basic', 'admin', 'totalEmployeeMonthly', 'totalEmployerMonthly', 'paymentDate'],
          transaction
        });

        const loanPayments = await LoanPayment.findAll({
          where: {
            organizationUuid,
            createdAt: {
              [Op.gte]: dayjs(startDate).startOf('day').toDate(),
              [Op.lte]: dayjs(endDate).endOf('day').toDate()
            }
          },
          attributes: ['amount', 'createdAt'],
          transaction
        });

        while (current.isSameOrBefore(end, 'month')) {
          const monthStart = current.startOf('month');
          const monthEnd = current.endOf('month');
          const monthLabel = current.format('MMM YYYY');

          const monthPayruns = payrunSummariesWithDate.filter((p) => {
            const payDate = dayjs(p.paymentDate);
            return payDate.isSameOrAfter(monthStart, 'day') && payDate.isSameOrBefore(monthEnd, 'day');
          });

          const monthlySalary = monthPayruns.reduce((sum, s) => sum + (parseFloat(s.basic) || 0), 0);
          const monthlySpk = monthPayruns.reduce((sum, s) => {
            return sum + (parseFloat(s.admin) || 0) +
              (parseFloat(s.totalEmployeeMonthly) || 0) +
              (parseFloat(s.totalEmployerMonthly) || 0);
          }, 0);

          const monthLoanPayments = loanPayments.filter((lp) => {
            const lpDate = dayjs(lp.createdAt);
            return lpDate.isSameOrAfter(monthStart, 'day') && lpDate.isSameOrBefore(monthEnd, 'day');
          });

          const monthlyLoanAndAdvance = monthLoanPayments.reduce((sum, lp) => sum + (parseFloat(lp.amount) || 0), 0);

          chartData.push({
            month: monthLabel,
            salary: monthlySalary,
            spk: monthlySpk,
            loanAndAdvance: monthlyLoanAndAdvance,
          });

          current = current.add(1, 'month');
        }
      }

      await transaction.commit();
      
      return {
        success: true,
        data: {
          employees: {
            total: totalEmployees,
            citizen: citizenCount,
            permanent: permanentCount,
            foreign: foreignCount,
            active: activeCount,
            inactive: inactiveCount,
            spkEnabled: permanentCount + citizenCount,
            spkDisabled: foreignCount,
          },
          advance: {
            salary: advanceSalary,
            spk: advanceSpk
          },
          deduction: {
            loan: deductionLoan,
            advanceSalary: deductionAdvanceSalary
          },
          loanPieData,
          advanceSalaryPieData,
          totalLoan: deductionLoan,
          totalAdvanceSalary: deductionAdvanceSalary,
          chartData,
          dataNotif: {
            reimbursements: reimbursementInitials,
            leave: leaveInitials,
            regulation: regularizationInitials,
          }
        }
      };
      
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceReport;