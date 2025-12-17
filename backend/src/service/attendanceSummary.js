if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Throw } = require('../../helper/response');
const { 
  sequelize, 
  Employee, 
  Departement, 
  PaySchedule,
  LeaveTypes,
} = require('../database/models');
const { Op } = require("sequelize");
const dayjs = require('dayjs');
const isSameOrAfter = require('dayjs/plugin/isSameOrAfter');
const isSameOrBefore = require('dayjs/plugin/isSameOrBefore');
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

const ServiceReport = require('./report');

class ServiceAttendanceSummary {
  static async getAttendanceSummary(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const { startDate, endDate, search } = input;


      const employees = await Employee.findAll({
        where: {
          organizationUuid,
          ...(search && { 
            [Op.or]: [
              { firstName: { [Op.iLike]: `%${search}%` } },
              { lastName: { [Op.iLike]: `%${search}%` } },
              { employeeId: { [Op.iLike]: `%${search}%` } },
            ]
          }),
        },
        attributes: ['uuid', 'firstName', 'middleName', 'lastName', 'employeeId', 'gender', 'createdAt'],
        include: [
          {
            model: Departement,
            attributes: ['uuid', 'name'],
          },
        ],
        transaction,
      });

      const dataPaySchedule = await PaySchedule.findOne({
        where: {
          organizationUuid,
        },
        transaction,
      });

      const workDays = dataPaySchedule?.workDays || [];
      const expectedWorkingDaysCount = workDays.length;

      const parsedStartDate = dayjs(startDate, 'DD-MMM-YYYY').startOf('day');
      const parsedEndDate = dayjs(endDate, 'DD-MMM-YYYY').endOf('day');
      const totalDaysInRange = parsedEndDate.diff(parsedStartDate, 'day') + 1;

      const summaryData = [];

      for (const employee of employees) {
        const attendanceCalendar = await ServiceReport.getEmployeeAttendanceCalendar(
          input,
          organizationUuid,
          employee.uuid
        );

        const summary = this.calculateEmployeeSummary(
          employee,
          attendanceCalendar,
          totalDaysInRange,
          expectedWorkingDaysCount,
          workDays,
          parsedStartDate,
          parsedEndDate
        );

        const filteredStatuses = Object.entries(attendanceCalendar || {})
          .filter(([dateStr]) => {
            const d = dayjs(dateStr, 'YYYY-MM-DD');
            return d.isValid() && !d.isBefore(parsedStartDate, 'day') && !d.isAfter(parsedEndDate, 'day');
          })
          .map(([dateStr, dayData]) => ({ date: dateStr, status: dayData?.status }));

        summaryData.push(summary);
      }

      await transaction.commit();
      return {
        organizationUuid,
        startDate,
        endDate,
        totalDays: totalDaysInRange,
        expectedWorkingDays: expectedWorkingDaysCount,
        workDays,
        employees: summaryData,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static calculateEmployeeSummary(
    employee,
    attendanceCalendar,
    totalDaysInRange,
    expectedWorkingDaysCount,
    workDays,
    parsedStartDate,
    parsedEndDate
  ) {
    let presentCount = 0;
    let halfDayCount = 0;
    let absentCount = 0;
    let paidLeaveCount = 0;
    let unpaidLeaveCount = 0;
    let holidayCount = 0;
    let weekendCount = 0;
    let noShiftCount = 0;

    const dayNameMap = {
      0: 'SUN',
      1: 'MON',
      2: 'TUE',
      3: 'WED',
      4: 'THU',
      5: 'FRI',
      6: 'SAT',
    };

    let actualWorkingDays = 0;
    let current = parsedStartDate.clone();
    while (current.isSameOrBefore(parsedEndDate, 'day')) {
      const dayName = dayNameMap[current.day()];
      if (workDays.includes(dayName)) {
        actualWorkingDays++;
      }
      current = current.add(1, 'day');
    }

    if (attendanceCalendar && typeof attendanceCalendar === 'object') {
      Object.entries(attendanceCalendar).forEach(([dateStr, dayData]) => {
        if (!dayData || !dayData.status) return;

        const entryDate = dayjs(dateStr, 'YYYY-MM-DD');
        if (!entryDate.isValid()) return;
        if (entryDate.isBefore(parsedStartDate, 'day') || entryDate.isAfter(parsedEndDate, 'day')) {
          return;
        }

        const status = dayData.status.toLowerCase();

        switch (status) {
          case 'present':
            presentCount++;
            break;
          case 'half-day':
            halfDayCount++;
            break;
          case 'absent':
            absentCount++;
            break;
          case 'paid-leave':
            paidLeaveCount++;
            break;
          case 'unpaid-leave':
            unpaidLeaveCount++;
            break;
          case 'holiday':
            holidayCount++;
            break;
          case 'weekend':
            weekendCount++;
            break;
          case 'no-shift-assigned':
            noShiftCount++;
            break;
          default:
            break;
        }
      });
    }

    const workedDaysValue = presentCount + (halfDayCount * 0.5);
    const paidOffTotal = paidLeaveCount + holidayCount + weekendCount;
    const payableDaysTotal = workedDaysValue + paidOffTotal;

    const workedDaysTotal = presentCount + (halfDayCount * 0.5);
    const onDutyDays = 0;
    const workedDaysTotalWithOnDuty = workedDaysTotal + onDutyDays;

    const unpaidOffTotal = unpaidLeaveCount + absentCount + (halfDayCount * 0.5);

    const employeeName = [employee.firstName, employee.middleName, employee.lastName]
      .filter(Boolean)
      .join(' ');

    const getInitials = (gender) => {
      if (!gender) return 'U';
      const g = gender.toLowerCase();
      if (g === 'male' || g === 'm') return 'M';
      if (g === 'female' || g === 'f') return 'F';
      return gender.charAt(0).toUpperCase();
    };

    return {
      uuid: employee.uuid,
      name: `${employeeName} - ${employee.employeeId || 'N/A'}`,
      initials: getInitials(employee.gender),
      department: employee.Departement?.name || null,
      expectedPayableDays: totalDaysInRange,
      payableDays: {
        workedDays: workedDaysValue,
        paidOff: paidOffTotal,
        total: payableDaysTotal,
      },
      expectedWorkingDays: actualWorkingDays,
      workedDays: {
        present: workedDaysTotal,
        onDuty: onDutyDays,
        total: workedDaysTotalWithOnDuty,
      },
      paidOff: {
        leave: paidLeaveCount,
        holidays: holidayCount,
        weekend: weekendCount,
        total: paidOffTotal,
      },
      unpaidOff: {
        leave: unpaidLeaveCount,
        absent: absentCount + (halfDayCount * 0.5),
        total: unpaidOffTotal,
      },
      rawCounts: {
        present: presentCount,
        halfDay: halfDayCount,
        absent: absentCount,
        paidLeave: paidLeaveCount,
        unpaidLeave: unpaidLeaveCount,
        holiday: holidayCount,
        weekend: weekendCount,
        noShift: noShiftCount,
      },
    };
  }

  static async getEmployeeAttendanceSummaryDetail(input, organizationUuid, employeeUuid) {
    try {
      const attendanceCalendar = await ServiceReport.getEmployeeAttendanceCalendar(
        input,
        organizationUuid,
        employeeUuid
      );

      const employee = await Employee.findOne({
        where: {
          uuid: employeeUuid,
          organizationUuid,
        },
        attributes: ['uuid', 'firstName', 'middleName', 'lastName', 'employeeId', 'gender'],
        include: [
          {
            model: Departement,
            attributes: ['uuid', 'name'],
          },
        ],
      });

      if (!employee) {
        throw new Throw()
          .customCode(404)
          .customMessage("Employee not found")
          .build();
      }

      const dataPaySchedule = await PaySchedule.findOne({
        where: {
          organizationUuid,
        },
      });

      const workDays = dataPaySchedule?.workDays || [];
      const expectedWorkingDaysCount = workDays.length;

      const parsedStartDate = dayjs(input.startDate, 'DD-MMM-YYYY').startOf('day');
      const parsedEndDate = dayjs(input.endDate, 'DD-MMM-YYYY').endOf('day');
      const totalDaysInRange = parsedEndDate.diff(parsedStartDate, 'day') + 1;

      const summary = this.calculateEmployeeSummary(
        employee,
        attendanceCalendar,
        totalDaysInRange,
        expectedWorkingDaysCount,
        workDays,
        parsedStartDate,
        parsedEndDate
      );

      return {
        summary,
        calendar: attendanceCalendar,
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = ServiceAttendanceSummary;
