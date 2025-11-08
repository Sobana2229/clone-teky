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
  BreakEmployee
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

  static async getEmployeeAttendanceCalendar(input, organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const { startDate, endDate, search } = input;
      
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
  
      // Get all eligible shifts for employee's department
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
  
      const parsedStartDate = dayjs(startDate, 'DD-MMM-YYYY').startOf('day').toDate();
      const parsedEndDate = dayjs(endDate, 'DD-MMM-YYYY').endOf('day').toDate();
  
      // Fetch ShiftEmployee assignments for the employee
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
  
      const attendanceRecords = await AttendanceEmployee.findAll({
          where: {
            employeeUuid: uuid,
            checkIn: {
              [Op.between]: [parsedStartDate, parsedEndDate],
            },
          },
          order: [['createdAt', 'ASC']],
          transaction,
      });

      // ✅ BREAK: Fetch actual break usage records from BreakEmployee (no FK needed)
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
  
      // Fetch approved regulations WITH DETAILS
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
  
      // Fetch attendance breaks (break policies)
      const attendanceBreaks = await AttendanceBreak.findAll({
          where: {
            organizationUuid: organizationUuid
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
          ],
          transaction
        });
  
      // Filter breaks applicable to employee's eligible shifts
      const applicableBreaksForEmployee = attendanceBreaks.filter(breakItem => {
        return breakItem.applicableShifts.some(breakShift => 
          eligibleShifts.some(employeeShift => 
            employeeShift.uuid === breakShift.shiftUuid
          )
        );
      });
  
      // Fetch approved leaves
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
  
      // Fetch holidays
      const dataHoliday = await LeaveTypeHoliday.findAll({
          where: {
              organizationUuid,
              date: {
                  [Op.between]: [parsedStartDate, parsedEndDate],
              },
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
  
      // Holiday eligibility validation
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
  
      // Create regulation details dates map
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

      // Create leave dates map
      const leaveDates = new Map();
      approvedLeaves.forEach(leave => {
          let currentLeaveDate = dayjs(leave.dateFrom);
          const endLeaveDate = dayjs(leave.dateTo);
          
          while (currentLeaveDate.isBefore(endLeaveDate) || currentLeaveDate.isSame(endLeaveDate, 'day')) {
              const leaveDateStr = currentLeaveDate.format('YYYY-MM-DD');
              leaveDates.set(leaveDateStr, {
                  uuid: leave.uuid,
                  leaveTypeName: leave.LeaveTypes?.leaveName || 'Leave',
                  selectType: leave.LeaveTypes?.selectType || 'paid',
                  code: leave.LeaveTypes?.code || '',
                  description: leave.LeaveTypes?.description || '',
                  reason: leave.reason,
                  dayCount: leave.dayCount,
                  dateFrom: leave.dateFrom,
                  dateTo: leave.dateTo,
                  status: leave.status,
                  leaveTypeUuid: leave.leaveUuid,
                  createdAt: leave.createdAt,
                  updatedAt: leave.updatedAt
              });
              currentLeaveDate = currentLeaveDate.add(1, 'day');
          }
      });
  
      // Create holiday dates map
      const holidayDates = new Map();
      applicableHolidays.forEach(holiday => {
          const holidayDateStr = dayjs(holiday.date).format('YYYY-MM-DD');
          holidayDates.set(holidayDateStr, {
              uuid: holiday.uuid,
              name: holiday.name,
              classification: holiday.classification,
              description: holiday.description,
              date: holiday.date,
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
      });
  
      // Calculate total hours for attendance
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
  
      // ✅ NEW: Get employee's break policy (1 policy per employee based on shift)
      // Type from this policy determines if break is paid or unpaid
      const getEmployeeBreakPolicy = (applicableBreaksForEmployee) => {
          if (!applicableBreaksForEmployee || applicableBreaksForEmployee.length === 0) {
              return null;
          }
          
          // Assumption: Employee only has 1 applicable break policy
          const breakPolicy = applicableBreaksForEmployee[0];
          
          return {
              uuid: breakPolicy.uuid,
              name: breakPolicy.name,
              type: breakPolicy.type, // ✅ This determines paid/unpaid
              fromTime: breakPolicy.fromTime,
              toTime: breakPolicy.toTime,
              color: breakPolicy.color,
              icon: breakPolicy.icon
          };
      };

      // ✅ NEW: Calculate total break hours from BreakEmployee records (actual usage)
      // Type is determined by break policy, not individual records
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
          
          return totalBreakMinutes / 60; // Convert to hours
      };
  
      // ✅ UPDATED: Calculate net working hours with break adjustment
      // Break can be added (paid) or subtracted (unpaid) based on policy type
      const calculateNetWorkingHours = (
          attendanceRecords, 
          regulationDetails = [], 
          paidBreakHours = 0,
          unpaidBreakHours = 0
      ) => {
          let totalMinutes = 0;
          
          // Calculate attendance hours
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
          
          // Calculate regulation hours
          if (regulationDetails && regulationDetails.length > 0) {
              regulationDetails.forEach((detail) => {
                  totalMinutes += detail.minutes;
              });
          }
          
          // Add paid break hours
          totalMinutes += (paidBreakHours * 60);
          
          // Subtract unpaid break hours
          totalMinutes -= (unpaidBreakHours * 60);
          
          // Ensure non-negative result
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
          
          if (attendance?.hoursSettingMode === "shift-hours" && shift?.fromTime && shift?.toTime) {
            const startTime = dayjs(`2000-01-01 ${shift.fromTime}`);
            const endTime = dayjs(`2000-01-01 ${shift.toTime}`);
            const fullDayMinutes = endTime.diff(startTime, 'minute');
            const fullDayHours = fullDayMinutes / 60;
            const halfDayHours = fullDayHours / 2;
            
            thresholds = { fullDayHours, halfDayHours };
          } else if (attendance?.fullDayHours && attendance?.halfDayHours) {
            const fullDayHours = timeStringToHours(attendance.fullDayHours);
            const halfDayHours = timeStringToHours(attendance.halfDayHours);
            thresholds = { fullDayHours, halfDayHours };
          }
          
          if (!Number.isFinite(thresholds.fullDayHours) || !Number.isFinite(thresholds.halfDayHours)) {
              thresholds = { fullDayHours: 8, halfDayHours: 4 };
          }
          
          return thresholds;
      };
  
      // ✅ SIMPLIFIED: Single hasBreak flag instead of separate paid/unpaid flags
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
          
          // ✅ SIMPLIFIED: Generic "Break" status, details in breakDetails object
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
              const date = dayjs(record.checkIn).format('YYYY-MM-DD');
              if (!grouped[date]) {
                  grouped[date] = [];
              }
              grouped[date].push(record);
          });
          return grouped;
      };

      // Group break employee records by date
      const groupBreaksByDate = (breakRecords) => {
          const grouped = {};
          breakRecords.forEach(record => {
              const date = dayjs(record.checkIn).format('YYYY-MM-DD');
              if (!grouped[date]) {
                  grouped[date] = [];
              }
              grouped[date].push(record);
          });
          return grouped;
      };
  
      const attendanceByDate = groupAttendanceByDate(attendanceRecords);
      const breaksByDate = groupBreaksByDate(breakEmployeeRecords);
      
      // ✅ Get employee's break policy (determines paid/unpaid for ALL break usage)
      const employeeBreakPolicy = getEmployeeBreakPolicy(applicableBreaksForEmployee);
      
      const start = dayjs(startDate, 'DD-MMM-YYYY');
      const end = dayjs(endDate, 'DD-MMM-YYYY');
      const attendanceData = {};
  
      let current = start;
      while (current.isBefore(end) || current.isSame(end, 'day')) {
          const dateStr = current.format('YYYY-MM-DD');
          
          const shiftForDate = getShiftForDate(dateStr, employeeShiftAssignments);
          
          // PRIORITY 1: Check for approved leaves
          if (leaveDates.has(dateStr)) {
              const leaveInfo = leaveDates.get(dateStr);
              const isPaidLeave = leaveInfo.selectType === 'paid';
              const leaveStatus = isPaidLeave ? 'paid-leave' : 'unpaid-leave';
              const leaveTypeDisplay = isPaidLeave ? 'Paid Leave' : 'Unpaid Leave';
              
              attendanceData[dateStr] = { 
                  status: leaveStatus, 
                  type: `${leaveTypeDisplay} - ${leaveInfo.leaveTypeName}`,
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
          // PRIORITY 2: Check for weekends
          else if (isNonWorkingDay(dateStr, dataPaySchedule)) {
              attendanceData[dateStr] = { 
                  status: 'weekend', 
                  type: 'Weekend',
                  hasShiftAssignment: !!shiftForDate,
                  shiftInfo: shiftForDate
              };
          } 
          // PRIORITY 3: Check for holidays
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
                      date: holidayInfo.date,
                      eligibilityDetails: holidayInfo.eligibilityDetails
                  }
              };
          } 
          // PRIORITY 4: Check for actual attendance + regulations + breaks
          else if (attendanceByDate[dateStr] || regulationDetailsDates.has(dateStr)) {
              const dayAttendance = attendanceByDate[dateStr] || [];
              const dayRegulationDetails = regulationDetailsDates.get(dateStr) || [];
              const dayBreakRecords = breaksByDate[dateStr] || [];
              
              if (!shiftForDate) {
                  const breakHoursUsed = calculateBreakHoursFromUsage(dayBreakRecords);
                  
                  attendanceData[dateStr] = {
                      status: 'no-shift-assigned',
                      type: 'No Shift Assigned',
                      hasAttendanceData: dayAttendance.length > 0,
                      hasRegulationData: dayRegulationDetails.length > 0,
                      hasBreakData: dayBreakRecords.length > 0,
                      attendanceHours: calculateTotalHours(dayAttendance),
                      regulationHours: dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0),
                      breakHoursUsed: breakHoursUsed,
                      breakType: employeeBreakPolicy?.type,
                      note: 'Cannot determine attendance status without shift assignment',
                      
                      // ✅ NEW: Total working hours
                      totalWorkingHours: calculateTotalHours(dayAttendance) + 
                                      dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0),
                      
                      // ✅ NEW: Check in/out records array
                      checkInOutRecords: dayAttendance.map(record => {
                          const hoursWorkedDecimal = record.checkIn && record.checkOut 
                              ? dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute') / 60
                              : 0;
                          
                          return {
                              uuid: record.uuid,
                              checkIn: record.checkIn,
                              checkOut: record.checkOut,
                              hoursWorked: convertDecimalToHHMM(hoursWorkedDecimal) // ✅ Format jadi HH:MM
                          };
                      })
                  };
              } else {
                  // Calculate break hours from actual usage
                  const breakHoursUsed = calculateBreakHoursFromUsage(dayBreakRecords);
                  
                  // Determine if should ADD or SUBTRACT based on policy type
                  let paidBreakHours = 0;
                  let unpaidBreakHours = 0;
                  
                  if (employeeBreakPolicy && breakHoursUsed > 0) {
                      if (employeeBreakPolicy.type === 'paid') {
                          paidBreakHours = breakHoursUsed;
                      } else {
                          unpaidBreakHours = breakHoursUsed;
                      }
                  }
                  
                  // Calculate net working hours
                  const netWorkingHours = calculateNetWorkingHours(
                      dayAttendance, 
                      dayRegulationDetails, 
                      paidBreakHours,
                      unpaidBreakHours
                  );
                  
                  const hasRegulation = dayRegulationDetails.length > 0;
                  const hasBreak = breakHoursUsed > 0;
                  
                  const thresholds = getAttendanceThresholds(attendanceShiftData, shiftForDate);
                  const attendanceStatus = determineAttendanceStatus(
                      netWorkingHours, 
                      thresholds, 
                      dateStr, 
                      hasRegulation, 
                      hasBreak
                  );
                  
                  // Add regulation details
                  if (hasRegulation) {
                      attendanceStatus.regulationDetails = dayRegulationDetails.map(detail => ({
                          regulationUuid: detail.regulationUuid,
                          detailUuid: detail.detailUuid,
                          actualCheckIn: detail.actualCheckIn,
                          actualCheckOut: detail.actualCheckOut,
                          hoursWorked: detail.hoursWorked
                      }));
                  }
                  
                  // Add break details (simplified structure)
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
                              breakDuration: dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute'),
                              breakHours: dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute') / 60
                          })),
                          totalBreakHours: breakHoursUsed,
                          appliedAs: employeeBreakPolicy.type === 'paid' ? 'added' : 'subtracted'
                      };
                  }
                  
                  attendanceStatus.shiftInfo = shiftForDate;
                  attendanceStatus.thresholds = thresholds;
                  
                  // Clear breakdown with break type indication
                  attendanceStatus.hoursBreakdown = {
                      grossAttendanceHours: calculateTotalHours(dayAttendance),
                      regulationHours: dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0),
                      breakHours: breakHoursUsed,
                      breakType: employeeBreakPolicy?.type,
                      breakApplied: employeeBreakPolicy?.type === 'paid' ? `+${paidBreakHours}` : `-${unpaidBreakHours}`,
                      netWorkingHours: netWorkingHours,
                      calculation: employeeBreakPolicy?.type === 'paid'
                          ? `(${calculateTotalHours(dayAttendance)} + ${dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0)} + ${paidBreakHours}) = ${netWorkingHours}`
                          : `(${calculateTotalHours(dayAttendance)} + ${dayRegulationDetails.reduce((sum, detail) => sum + detail.hoursWorked, 0)}) - ${unpaidBreakHours} = ${netWorkingHours}`
                  };
                  
                  // ✅ NEW: Total working hours (net hours after break adjustment)
                  attendanceStatus.totalWorkingHours = netWorkingHours;
                  
                  // ✅ NEW: Check in/out records array
                  attendanceStatus.checkInOutRecords = dayAttendance.map(record => {
                      const hoursWorkedDecimal = record.checkIn && record.checkOut 
                          ? dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute') / 60
                          : 0;
                      
                      return {
                          uuid: record.uuid,
                          checkIn: record.checkIn,
                          checkOut: record.checkOut,
                          hoursWorked: convertDecimalToHHMM(hoursWorkedDecimal) // ✅ Format jadi HH:MM
                      };
                  });

                  // ✅ BARU: Tambah break records ke response
                  attendanceStatus.breakRecords = dayBreakRecords.map(record => {
                      const breakDurationMinutes = dayjs(record.checkOut).diff(dayjs(record.checkIn), 'minute');
                      const breakDurationHours = breakDurationMinutes / 60;

                      return {
                          uuid: record.uuid,
                          checkIn: record.checkIn,
                          checkOut: record.checkOut,
                          breakDuration: convertDecimalToHHMM(breakDurationHours),
                          breakDurationMinutes: breakDurationMinutes,
                          type: employeeBreakPolicy?.type || 'unpaid', // paid atau unpaid
                          policyName: employeeBreakPolicy?.name
                      };
                  });
                  
                  attendanceData[dateStr] = attendanceStatus;
              }
          } 
          // PRIORITY 5: Default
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

  static async deleteAttendance(input, organizationUuid, uuid, type, attendanceUuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      if(type == "attendace"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Attendance',
          'Edit'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        const data = await AttendanceEmployee.findOne({
          where: {
            uuid: attendanceUuid,
            organizationUuid
          },
          transaction
        });
        
        if (!data) {
          await transaction.rollback();
          throw new Error("Attendance record not found");
        }
        
        await AttendanceEmployee.destroy({
          where: {
            uuid: attendanceUuid,
            organizationUuid
          },
          transaction
        });
        
        await transaction.commit();
        return "Success delete attendance detail";
      }
      
      await transaction.rollback();
      throw new Error("Invalid type parameter");
      
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceReport;