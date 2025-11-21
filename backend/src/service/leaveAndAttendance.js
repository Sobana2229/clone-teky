if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { WorkLocation, sequelize, City, State, Holiday, Shift, CoreHoursSlotShift, EligibilityCriteriaShift, Country, Departement, Designation, Attendance, AttendanceAndShift, AttendanceAndDepartment, AttendanceAndEmploymentType, AttendanceAndUser, EmploymentType, Employee, AttendancePolicy, WeekendScheduleShift, AttendanceGracePeriodRule, AttendanceGracePeriodRuleCondition, CriteriaBasedEmployees, LeaveTypes, AttendanceBreak, AttendanceBreakApplicableShift, LeaveTypeHoliday, LeaveTypeHolidayApplicableFor, Organizations, EffectiveDayBreakPlan, EffectiveDayLeaveTypesPlan, EffectiveDayAttendancePlan } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const ValidationLeaveAndAttendance = require('../validations/leaveAndAttendance');
const { Op } = require('sequelize');
const { parseCSVFromRequest, createWeekendScheduleData } = require('../../helper/globalHalper');
const MiddlewareAuth = require('../middlewares/auth');
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
dayjs.extend(utc);
dayjs.extend(timezone);

class ServiceLeaveAndAttendance {
  static async list(pagination, organizationsUuid, type, auth) {
    const transaction = await sequelize.transaction();
    try {
      const { page, limit, offset } = pagination;
      const options = {
        where: { organizationUuid: organizationsUuid },
        order: [["createdAt", "DESC"]],
        transaction,
      };

      if (type === "shift") {
        options.include = [
          { model: CoreHoursSlotShift },
          { model: EligibilityCriteriaShift },
        ];
      }

      if (type === "attendance") {
        options.include = [
          { model: AttendanceAndDepartment },
          { model: AttendanceAndEmploymentType },
          { model: AttendanceAndUser },
          { model: AttendanceAndShift },
        ];
      }
      if (type === "leave-types") {
        options.include = [
          { 
            model: CriteriaBasedEmployees,
          }
        ];
      }
      if (type === "attendance-break") {
        options.include = [
          { 
            model: AttendanceBreakApplicableShift,
            as: 'applicableShifts'
          },
        ];
      }
      if (type === "leave-type-holiday") {
        options.include = [
          { 
            model: LeaveTypeHolidayApplicableFor,
            as: 'applicableFor',
            include: [
              {
                model: City,
                as: 'city',
                attributes: ['id', 'name'],
              },
              {
                model: Shift,
                as: 'shift',
                attributes: ['uuid', 'shiftName']
              }
            ]
          },
          { 
            model: Organizations,
            as: "organizationDetail",
            attributes: ['uuid', 'name'],
            include: [
              {
                model: Country,
                attributes: ['id', 'name'],
              },
            ]
          }
        ];
      }

      let totalData = 0;
      let totalPage = 1;
      let data = [];
      if (type === "holiday") {
        totalData = await Holiday.count({ where: options.where, transaction });
        totalPage = Math.ceil(limit ? totalData / limit : 1);
        data = await Holiday.findAll({ ...options, offset, limit });
      }
      if (type === "shift") {
        totalData = await Shift.count({ where: options.where, transaction });
        totalPage = Math.ceil(limit ? totalData / limit : 1);
        data = await Shift.findAll({ ...options, offset, limit });
      }
      if (type === "attendance") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Attendance Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        totalData = await Attendance.count({ where: options.where, transaction });
        totalPage = Math.ceil(limit ? totalData / limit : 1);
        data = await Attendance.findAll({ ...options, offset, limit });
      }
      if (type === "attendance-policy") {
        return data = await AttendancePolicy.findOne({ ...options, offset, limit });
      }
      if (type === "leave-types") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Leave Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        totalData = await LeaveTypes.count({ where: options.where, transaction });
        totalPage = Math.ceil(limit ? totalData / limit : 1);
        data = await LeaveTypes.findAll({
          ...options,
          attributes: ['uuid', 'leaveName', 'leaveAllocation', 'selectType', 'createdAt', 'isActive'],
          offset,
          limit
        });
      }
      if (type === "attendance-break") {
        totalData = await AttendanceBreak.count({ where: options.where, transaction });
        totalPage = Math.ceil(limit ? totalData / limit : 1);
        data = await AttendanceBreak.findAll({ ...options, offset, limit });
      }
      if (type === "leave-type-holiday") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Holidays',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        totalData = await LeaveTypeHoliday.count({ where: options.where, transaction });
        totalPage = Math.ceil(limit ? totalData / limit : 1);
        data = await LeaveTypeHoliday.findAll({ ...options, offset, limit });
      }
      await transaction.commit();
      return new List(data)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async findOne(uuid, organizationsUuid, type, auth) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type == "holiday"){
        data = await Holiday.findOne({
          where: {
            uuid: uuid,
            organizationUuid: organizationsUuid
          },
          transaction
        });
      }else if(type == "shift"){
        data = await Shift.findOne({
          where: {
            uuid: uuid,
            organizationUuid: organizationsUuid
          },
          include:[
            { model: CoreHoursSlotShift },
            { model: EligibilityCriteriaShift,
              include: [
                {model: City},
                {model: Departement},
              ]
            },
            {model: WeekendScheduleShift},
          ],
          transaction
        });
      } else if(type == "attendance"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Attendance Setting',
          'Full Access'
        );

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();

        data = await Attendance.findOne({
          where: {
            uuid,
            organizationUuid: organizationsUuid
          },
          include: [
            {
              model: AttendanceAndDepartment,
              include: [{ model: Departement }]
            },
            {
              model: AttendanceAndEmploymentType,
              include: [{ model: EmploymentType }]
            },
            {
              model: AttendanceAndUser,
              include: [
                {
                  model: Employee,
                  attributes: ['firstName', 'middleName', 'lastName']
                }
              ]
            },
            {
              model: AttendanceAndShift,
              include: [{ model: Shift }]
            },
            {
              model: AttendanceGracePeriodRule,
              include: [
                {
                  model: AttendanceGracePeriodRuleCondition,
                  as: 'gracePeriodRuleCondition'
                }
              ]
            },
            {
              model: EffectiveDayAttendancePlan,
              as: 'attendancePlan'
            }
          ],
          transaction
        });
      } else if(type == "leave-types"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Leave Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
            
        data = await LeaveTypes.findOne({
          where: {
            uuid: uuid,
            organizationUuid: organizationsUuid
          },
          include: [
            {
              model: CriteriaBasedEmployees,
              include: [
                {
                  model: City,
                  attributes: ['id', 'name']
                },
                {
                  model: Departement,
                  attributes: ['uuid', 'name']
                },
                {
                  model: Designation,
                  attributes: ['uuid', 'name']
                },
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                }
              ]
            },
            {
              model: EffectiveDayLeaveTypesPlan,
              as: 'leaveTypePlan',
            }
          ],
          transaction
        });
      } else if(type == "attendance-break"){
        data = await AttendanceBreak.findOne({
          where: {
            uuid: uuid,
            organizationUuid: organizationsUuid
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
            },
          ],
          transaction
        });
      } else if(type == "leave-type-holiday"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Holidays',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        data = await LeaveTypeHoliday.findOne({
          where: {
            uuid: uuid,
            organizationUuid: organizationsUuid
          },
          include: [
            {
              model: LeaveTypeHolidayApplicableFor,
              as: 'applicableFor',
              include: [
                {
                  model: City,
                  as: 'city',
                  attributes: ['id', 'name']
                },
                {
                  model: Shift,
                  as: 'shift',
                  attributes: ['uuid', 'shiftName']
                }
              ]
            }
          ],
          transaction
        });
      }

      if (data?.workLocation && typeof data.workLocation === "string") {
        try {
          data.workLocation = JSON.parse(data.workLocation);
        } catch (e) {
          new Throw()
            .customCode(400)
            .customMessage(`Invalid JSON in workLocation: ${data.workLocation}`)
            .build();
          data.workLocation = [];
        }
      }

      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createHoliday(input, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLeaveAndAttendance(input)
        .withName(type)
        .withStartDate(type)
        .withEndDate(type)
        .withWorkLocation(type)
        .build();

      const startDate = new Date(input.startDate);
      const endDate = new Date(input.endDate);
      if (endDate < startDate) {
        new Throw()
          .customCode(400)
          .customMessage("End date cannot be before start date")
          .build();
      }

      const duplicate = await Holiday.findOne({
        where: {
          holidayName: input.holidayName,
          organizationUuid: organizationsUuid,
          startDate: startDate,
          endDate: endDate
        },
        transaction
      });
      if (duplicate) {
        new Throw()
          .customCode(409)
          .customMessage("Holiday already exists for this date range")
          .build();
      }

      await Holiday.create({
        organizationUuid: organizationsUuid,
        holidayName: input.holidayName,
        startDate: startDate,
        endDate: endDate,
        description: input.description,
        workLocation: JSON.stringify(input.workLocation)
      }, { transaction });

      await transaction.commit();
      return "success create holiday";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createShift(input, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLeaveAndAttendance(input)
        .withName(type)
        .withStartDate(type)
        .withEndDate(type)
        .build();

      const existingShift = await Shift.findOne({
        where: {
          shiftName: input.shiftName,
          organizationUuid: organizationsUuid
        },
        transaction
      });
      if (existingShift) {
        throw new Throw()
          .customCode(400)
          .customMessage("Shift name already exists in this organization")
          .build();
      }

      if (input.eligibilityCriteria && input.eligibilityCriteria.length > 0) {
        const cityIds = [];
        const departmentUuids = [];
        for (const element of input.eligibilityCriteria) {
          if (element.field === "Locations") {
            cityIds.push(...element.value.map(loc => loc.value));
          } else if (element.field === "Departments") {
            departmentUuids.push(...element.value.map(dept => dept.value));
          }
        }
        if (cityIds.length > 0) {
          const existingCityIds = await EligibilityCriteriaShift.findAll({
            where: {
              organizationUuid: organizationsUuid,
              field: "Locations",
              cityId: {
                [Op.in]: cityIds
              }
            },
            include: [{
              model: Shift,
              attributes: ['shiftName']
            }],
            transaction
          });

          if (existingCityIds.length > 0) {
            const duplicateCities = existingCityIds.map(item => 
              `City already used in shift "${item.Shift.shiftName}"`
            ).join(', ');
            
            throw new Throw()
              .customCode(400)
              .customMessage(`Duplicate location eligibility criteria: ${duplicateCities}`)
              .build();
          }
        }

        if (departmentUuids.length > 0) {
          const existingDepartmentUuids = await EligibilityCriteriaShift.findAll({
            where: {
              organizationUuid: organizationsUuid,
              field: "Departments",
              departmentUuid: {
                [Op.in]: departmentUuids
              }
            },
            include: [{
              model: Shift,
              attributes: ['shiftName']
            }],
            transaction
          });

          if (existingDepartmentUuids.length > 0) {
            const duplicateDepartments = existingDepartmentUuids.map(item => 
              `Department is already used in shift "${item.Shift.shiftName}"`
            ).join(', ');
            
            throw new Throw()
              .customCode(400)
              .customMessage(`Duplicate department eligibility criteria: ${duplicateDepartments}`)
              .build();
          }
        }
      }
      
      const newestShift = await Shift.create({
        organizationUuid: organizationsUuid,
        shiftName: input.shiftName,
        color: input.color,
        weekendBasedOn: input.weekendBasedOn,
        fromTime: input.fromTime,
        toTime: input.toTime,
      }, { transaction });

      // if (input.coreHoursSlots && input.coreHoursSlots.length > 0) {
      //   const validCoreHours = input.coreHoursSlots.filter(element => 
      //     element.from && element.to && 
      //     element.from.trim() !== '' && element.to.trim() !== ''
      //   );
      //   for (const element of validCoreHours) {
      //     await CoreHoursSlotShift.create({
      //       organizationUuid: organizationsUuid,
      //       shiftUuid: newestShift.uuid,
      //       from: element.from,
      //       to: element.to,
      //     }, { transaction });
      //   }
      // }

      if (input.eligibilityCriteria && input.eligibilityCriteria.length > 0) {
        for (const element of input.eligibilityCriteria) {
          if (element.field === "Locations") {
            for (const loc of element.value) {
              await EligibilityCriteriaShift.create({
                organizationUuid: organizationsUuid,
                shiftUuid: newestShift.uuid,
                field: element.field,
                cityId: loc.value,
                departmentUuid: null,
              }, { transaction });
            }
          } else if (element.field === "Departments") {
            for (const dept of element.value) {
              await EligibilityCriteriaShift.create({
                organizationUuid: organizationsUuid,
                shiftUuid: newestShift.uuid,
                field: element.field,
                cityId: null,
                departmentUuid: dept.value,
              }, { transaction });
            }
          }
        }
      }
      
      if(input.weekendBasedOn === "shift"){
        if (input.weekendSchedule && Object.keys(input.weekendSchedule).length > 0) {
          const weekendScheduleData = createWeekendScheduleData(
            input.weekendSchedule, 
            newestShift.uuid, 
            organizationsUuid
          );
          
          if (weekendScheduleData.length > 0) {
            await WeekendScheduleShift.bulkCreate(weekendScheduleData, { transaction });
          }
        }
      }
      await transaction.commit();
      return `success create ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createAttendance(input, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      if (input.effectiveDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const effectiveDateFormatted = dayjs(input.effectiveDate).format('YYYY-MM-DD');
        
        if (effectiveDateFormatted < today) {
          throw new Throw()
            .customCode(400)
            .customMessage("Effective date cannot be a past day. Please select today or a future date")
            .build();
        }
      }
      
      // Validate duplicates for applicable entity
      if (input?.applicableTo && input?.selectValue?.length) {
        const selectValues = input.selectValue.map(item => item.value);
        if (input.applicableTo === "Shift") {
          // Cek apakah shift sudah digunakan oleh attendance lain
          const existingAttendanceShifts = await AttendanceAndShift.findAll({
            where: {
              organizationUuid: organizationsUuid,
              shiftUuid: { [Op.in]: selectValues }
            },
            include: [
              { 
                model: Attendance, 
                attributes: ['uuid', 'settingsName'] 
              },
              {
                model: Shift,
                attributes: ['uuid', 'shiftName']
              }
            ],
            transaction
          });

          // Cek apakah shift sudah digunakan oleh leave-types biasa
          const existingLeaveTypeShifts = await CriteriaBasedEmployees.findAll({
            where: {
              organizationUuid: organizationsUuid,
              field: "Shift",
              shiftUuid: { [Op.in]: selectValues }
            },
            include: [
              {
                model: Shift,
                attributes: ['uuid', 'shiftName']
              },
              {
                model: LeaveTypes,
                as: 'leaveType',
                attributes: ['uuid', 'leaveName']
              }
            ],
            transaction
          });

          // Cek apakah shift sudah digunakan oleh leave-type-holiday
          const existingHolidayShifts = await LeaveTypeHolidayApplicableFor.findAll({
            where: {
              organizationUuid: organizationsUuid,
              field: "Shift",
              shiftUuid: { [Op.in]: selectValues }
            },
            include: [
              {
                model: Shift,
                as: 'shift',
                attributes: ['uuid', 'shiftName']
              },
              {
                model: LeaveTypeHoliday,
                as: 'leaveTypeHoliday',
                attributes: ['uuid', 'name']
              }
            ],
            transaction
          });

          const allDuplicates = [...existingAttendanceShifts, ...existingLeaveTypeShifts, ...existingHolidayShifts];

          if (allDuplicates.length > 0) {
            const duplicateShifts = allDuplicates.map(item => {
              const shiftName = item.shift?.shiftName || item.Shift?.shiftName || 'Unknown';
              const attendanceName = item.Attendance?.settingsName || 'Unknown';
              const leaveTypeName = item.leaveType?.leaveName || 'Unknown';
              const holidayName = item.leaveTypeHoliday?.name || 'Unknown';
              
              if (attendanceName !== 'Unknown') {
                return `${shiftName} (already used by attendance: ${attendanceName})`;
              } else if (leaveTypeName !== 'Unknown') {
                return `${shiftName} (already used by leave type: ${leaveTypeName})`;
              } else if (holidayName !== 'Unknown') {
                return `${shiftName} (already used by holiday: ${holidayName})`;
              }
              return `${shiftName} (already used)`;
            });
            
            throw new Throw()
              .customCode(400)
              .customMessage(`Selected shifts are already used by other attendances, leave types, or holidays: ${duplicateShifts.join(', ')}`)
              .build();
          }
        } else if (input.applicableTo === "Department") {
          const existingDepartments = await AttendanceAndDepartment.findAll({
            where: {
              organizationUuid: organizationsUuid,
              departmentUuid: { [Op.in]: selectValues }
            },
            include: [{ model: Attendance, attributes: ['settingsName'] }],
            transaction
          });
          if (existingDepartments.length > 0) {
            const duplicateDepartments = existingDepartments.map(item =>
              `Department UUID ${item.departmentUuid} already used in attendance "${item.Attendance.settingsName}"`
            ).join(', ');
            throw new Throw()
              .customCode(400)
              .customMessage(`Duplicate department assignment: ${duplicateDepartments}`)
              .build();
          }
        } else if (input.applicableTo === "Employment Type") {
          const existingEmploymentTypes = await AttendanceAndEmploymentType.findAll({
            where: {
              organizationUuid: organizationsUuid,
              employmentTypeUuid: { [Op.in]: selectValues }
            },
            include: [{ model: Attendance, attributes: ['settingsName'] }],
            transaction
          });
          if (existingEmploymentTypes.length > 0) {
            const duplicateEmploymentTypes = existingEmploymentTypes.map(item =>
              `Employment Type UUID ${item.employmentTypeUuid} already used in attendance "${item.Attendance.settingsName}"`
            ).join(', ');
            throw new Throw()
              .customCode(400)
              .customMessage(`Duplicate employment type assignment: ${duplicateEmploymentTypes}`)
              .build();
          }
        } else if (input.applicableTo === "User") {
          const existingUsers = await AttendanceAndUser.findAll({
            where: {
              organizationUuid: organizationsUuid,
              employeeUuid: { [Op.in]: selectValues }
            },
            include: [{ model: Attendance, attributes: ['settingsName'] }],
            transaction
          });
          if (existingUsers.length > 0) {
            const duplicateUsers = existingUsers.map(item =>
              `Employee UUID ${item.employeeUuid} already used in attendance "${item.Attendance.settingsName}"`
            ).join(', ');
            throw new Throw()
              .customCode(400)
              .customMessage(`Duplicate user assignment: ${duplicateUsers}`)
              .build();
          }
        }
      }

      // Validate unique settingsName within organization
      if (input.settingsName && input.settingsName.trim() !== '') {
        const existingAttendance = await Attendance.findOne({
          where: {
            settingsName: input.settingsName,
            organizationUuid: organizationsUuid
          },
          transaction
        });
        if (existingAttendance) {
          throw new Throw()
            .customCode(400)
            .customMessage("Attendance settings name already exists in this organization")
            .build();
        }
      }

      // Create Attendance
      const newestAttendance = await Attendance.create({
        ...input,
        organizationUuid: organizationsUuid,
      }, { transaction });

      // Scheduler create plan if effectiveDate future
      if (input.effectiveDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const effectiveDateFormatted = dayjs(input.effectiveDate).format('YYYY-MM-DD');
        if (effectiveDateFormatted !== today) {
          await EffectiveDayAttendancePlan.create({
            organizationUuid: organizationsUuid,
            attendanceUuid: newestAttendance.uuid,
            settingsName: input.settingsName,
            applicableTo: input.applicableTo,
            workingHoursCalculation: input.workingHoursCalculation,
            expectedHoursMode: input.expectedHoursMode,
            hoursSettingMode: input.hoursSettingMode,
            fullDayHours: input.fullDayHours,
            halfDayHours: input.halfDayHours,
            expectedHoursPerDay: input.expectedHoursPerDay,
            allowOvertimeAndDeviation: input.allowOvertimeAndDeviation,
            imposeMaximumHoursPerDay: input.imposeMaximumHoursPerDay,
            maxHoursPerDay: input.maxHoursPerDay,
            roundOff: input.roundOff,
            roundOffFirstCheckIn: input.roundOffFirstCheckIn,
            roundOffLastCheckOut: input.roundOffLastCheckOut,
            roundOffWorkedHours: input.roundOffWorkedHours,
            gracePeriodPolicy: input.gracePeriodPolicy,
            regularizationPolicy: input.regularizationPolicy,
            regularizationDaysLimit: input.regularizationDaysLimit,
            restrictRegularizationDays: input.restrictRegularizationDays,
            maxRegularizationDaysPerMonth: input.maxRegularizationDaysPerMonth,
            effectiveDate: input.effectiveDate,
          }, { transaction });
        }
      }

      // Mapping applicableTo & selectValue
      if (input?.applicableTo === "Shift" && input?.selectValue?.length) {
        for (const element of input.selectValue) {
          await AttendanceAndShift.create({
            organizationUuid: organizationsUuid,
            attendanceUuid: newestAttendance.uuid,
            shiftUuid: element?.value,
          }, { transaction });
        }
      } else if (input?.applicableTo === "Department" && input?.selectValue?.length) {
        for (const element of input.selectValue) {
          await AttendanceAndDepartment.create({
            organizationUuid: organizationsUuid,
            attendanceUuid: newestAttendance.uuid,
            departmentUuid: element?.value,
          }, { transaction });
        }
      } else if (input?.applicableTo === "Employment Type" && input?.selectValue?.length) {
        for (const element of input.selectValue) {
          await AttendanceAndEmploymentType.create({
            organizationUuid: organizationsUuid,
            attendanceUuid: newestAttendance.uuid,
            employmentTypeUuid: element?.value,
          }, { transaction });
        }
      } else if (input?.applicableTo === "User" && input?.selectValue?.length) {
        for (const element of input.selectValue) {
          await AttendanceAndUser.create({
            organizationUuid: organizationsUuid,
            attendanceUuid: newestAttendance.uuid,
            employeeUuid: element?.value,
          }, { transaction });
        }
      }

      // Grace Period Policy insertion
      if (input?.gracePeriodPolicy && input?.gracePeriodRules?.length) {
        for (let ruleIndex = 0; ruleIndex < input.gracePeriodRules.length; ruleIndex++) {
          const rule = input.gracePeriodRules[ruleIndex];
          const gracePeriodRule = await AttendanceGracePeriodRule.create({
            organizationUuid: organizationsUuid,
            attendanceUuid: newestAttendance.uuid,
            ruleOrder: ruleIndex + 1,
            deviationType: rule.deviationType,
            deviationCount: rule.deviationCount,
            timePeriod: rule.timePeriod,
            multipleValue: rule.multipleValue,
            multiplePeriod: rule.multiplePeriod,
            deductDays: rule.deductDays,
            leaveTypes: rule.leaveTypes
          }, { transaction });

          if (rule.deviationConditions) {
            const conditionMapping = {
              'lateCheckIn': 'lateCheckIn',
              'earlyCheckOut': 'earlyCheckOut',
              'lessWorkingHours': 'lessWorkingHours',
              'lessCoreHours': 'lessCoreHours'
            };
            for (const [conditionKey, conditionData] of Object.entries(rule.deviationConditions)) {
              if (conditionData?.enabled) {
                await AttendanceGracePeriodRuleCondition.create({
                  organizationUuid: organizationsUuid,
                  gracePeriodRuleUuid: gracePeriodRule.uuid,
                  conditionType: conditionMapping[conditionKey] || conditionKey,
                  enabled: conditionData.enabled,
                  time: conditionData.time
                }, { transaction });
              }
            }
          }
        }
      }

      await transaction.commit();
      return `success create ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async updateAttendance(input, organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      if (input.effectiveDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const effectiveDateFormatted = dayjs(input.effectiveDate).format('YYYY-MM-DD');
        
        if (effectiveDateFormatted < today) {
          throw new Throw()
            .customCode(400)
            .customMessage("Effective date cannot be a past day. Please select today or a future date")
            .build();
        }
      }

      const existingAttendance = await Attendance.findByPk(uuid, { transaction });
      if (!existingAttendance) {
        throw new Throw()
          .customCode(404)
          .customMessage("Attendance Not Found")
          .build();
      }

      const isToday = (date) => {
        const now = dayjs().tz('Asia/Jakarta');
        const compareDate = dayjs(date).tz('Asia/Jakarta');
        return compareDate.format('YYYY-MM-DD') === now.format('YYYY-MM-DD');
      };

      if (input.effectiveDate) {
        if (isToday(input.effectiveDate)) {
          // kalau effectiveDate hari ini: pakai data dari plan (kalau ada), hapus rencana tsb
          const existingPlan = await EffectiveDayAttendancePlan.findOne({
            where: { attendanceUuid: uuid },
            transaction
          });

          if (existingPlan) {
            await existingAttendance.update({
              settingsName: existingPlan.settingsName || input.settingsName || existingAttendance.settingsName,
              applicableTo: existingPlan.applicableTo || input.applicableTo || existingAttendance.applicableTo,
              workingHoursCalculation: existingPlan.workingHoursCalculation || input.workingHoursCalculation || existingAttendance.workingHoursCalculation,
              expectedHoursMode: existingPlan.expectedHoursMode || input.expectedHoursMode || existingAttendance.expectedHoursMode,
              hoursSettingMode: existingPlan.hoursSettingMode || input.hoursSettingMode || existingAttendance.hoursSettingMode,
              fullDayHours: existingPlan.fullDayHours || input.fullDayHours || existingAttendance.fullDayHours,
              halfDayHours: existingPlan.halfDayHours || input.halfDayHours || existingAttendance.halfDayHours,
              expectedHoursPerDay: existingPlan.expectedHoursPerDay || input.expectedHoursPerDay || existingAttendance.expectedHoursPerDay,
              allowOvertimeAndDeviation: existingPlan.allowOvertimeAndDeviation !== undefined ? existingPlan.allowOvertimeAndDeviation : input.allowOvertimeAndDeviation ?? existingAttendance.allowOvertimeAndDeviation,
              imposeMaximumHoursPerDay: existingPlan.imposeMaximumHoursPerDay !== undefined ? existingPlan.imposeMaximumHoursPerDay : input.imposeMaximumHoursPerDay ?? existingAttendance.imposeMaximumHoursPerDay,
              maxHoursPerDay: existingPlan.maxHoursPerDay || input.maxHoursPerDay || existingAttendance.maxHoursPerDay,
              roundOff: existingPlan.roundOff !== undefined ? existingPlan.roundOff : input.roundOff ?? existingAttendance.roundOff,
              roundOffFirstCheckIn: existingPlan.roundOffFirstCheckIn ?? input.roundOffFirstCheckIn ?? existingAttendance.roundOffFirstCheckIn,
              roundOffLastCheckOut: existingPlan.roundOffLastCheckOut ?? input.roundOffLastCheckOut ?? existingAttendance.roundOffLastCheckOut,
              roundOffWorkedHours: existingPlan.roundOffWorkedHours ?? input.roundOffWorkedHours ?? existingAttendance.roundOffWorkedHours,
              gracePeriodPolicy: existingPlan.gracePeriodPolicy !== undefined ? existingPlan.gracePeriodPolicy : input.gracePeriodPolicy ?? existingAttendance.gracePeriodPolicy,
              regularizationPolicy: existingPlan.regularizationPolicy || input.regularizationPolicy || existingAttendance.regularizationPolicy,
              regularizationDaysLimit: existingPlan.regularizationDaysLimit ?? input.regularizationDaysLimit ?? existingAttendance.regularizationDaysLimit,
              restrictRegularizationDays: existingPlan.restrictRegularizationDays ?? input.restrictRegularizationDays ?? existingAttendance.restrictRegularizationDays,
              maxRegularizationDaysPerMonth: existingPlan.maxRegularizationDaysPerMonth ?? input.maxRegularizationDaysPerMonth ?? existingAttendance.maxRegularizationDaysPerMonth
            }, { transaction });

            await EffectiveDayAttendancePlan.destroy({
              where: { uuid: existingPlan.uuid },
              transaction
            });
          } else {
            // jika plan tidak ada, update data langsung sesuai input
            await existingAttendance.update({
              ...input,
              organizationUuid: organizationsUuid,
            }, { transaction });
          }
        } else {
          // jika effectiveDate bukan hari ini, update/create plan saja
          const existingPlan = await EffectiveDayAttendancePlan.findOne({
            where: { attendanceUuid: uuid },
            transaction
          });
          if (existingPlan) {
            await existingPlan.update({
              ...input,
              organizationUuid: organizationsUuid,
              effectiveDate: input.effectiveDate
            }, { transaction });
          } else {
            await EffectiveDayAttendancePlan.create({
              ...input,
              organizationUuid: organizationsUuid,
              attendanceUuid: uuid,
              effectiveDate: input.effectiveDate
            }, { transaction });
          }
        }
      } else {
        // jika tidak ada effectiveDate, update data utama saja
        await existingAttendance.update({
          ...input,
          organizationUuid: organizationsUuid,
        }, { transaction });
      }

      // Validasi shift duplikat untuk update (exclude current attendance)
      if (input?.applicableTo === "Shift" && input?.selectValue?.length) {
        const selectValues = input.selectValue.map(item => item.value).filter(Boolean);
        
        if (selectValues.length > 0) {
          // Cek apakah shift sudah digunakan oleh attendance lain (exclude current attendance)
          const existingAttendanceShifts = await AttendanceAndShift.findAll({
            where: {
              organizationUuid: organizationsUuid,
              shiftUuid: { [Op.in]: selectValues },
              attendanceUuid: { [Op.ne]: uuid } // Exclude current attendance
            },
            include: [
              { 
                model: Attendance, 
                attributes: ['uuid', 'settingsName'] 
              },
              {
                model: Shift,
                attributes: ['uuid', 'shiftName']
              }
            ],
            transaction
          });

          // Cek apakah shift sudah digunakan oleh leave-types biasa
          const existingLeaveTypeShifts = await CriteriaBasedEmployees.findAll({
            where: {
              organizationUuid: organizationsUuid,
              field: "Shift",
              shiftUuid: { [Op.in]: selectValues }
            },
            include: [
              {
                model: Shift,
                attributes: ['uuid', 'shiftName']
              },
              {
                model: LeaveTypes,
                as: 'leaveType',
                attributes: ['uuid', 'leaveName']
              }
            ],
            transaction
          });

          // Cek apakah shift sudah digunakan oleh leave-type-holiday
          const existingHolidayShifts = await LeaveTypeHolidayApplicableFor.findAll({
            where: {
              organizationUuid: organizationsUuid,
              field: "Shift",
              shiftUuid: { [Op.in]: selectValues }
            },
            include: [
              {
                model: Shift,
                as: 'shift',
                attributes: ['uuid', 'shiftName']
              },
              {
                model: LeaveTypeHoliday,
                as: 'leaveTypeHoliday',
                attributes: ['uuid', 'name']
              }
            ],
            transaction
          });

          const allDuplicates = [...existingAttendanceShifts, ...existingLeaveTypeShifts, ...existingHolidayShifts];

          if (allDuplicates.length > 0) {
            const duplicateShifts = allDuplicates.map(item => {
              const shiftName = item.shift?.shiftName || item.Shift?.shiftName || 'Unknown';
              const attendanceName = item.Attendance?.settingsName || 'Unknown';
              const leaveTypeName = item.leaveType?.leaveName || 'Unknown';
              const holidayName = item.leaveTypeHoliday?.name || 'Unknown';
              
              if (attendanceName !== 'Unknown') {
                return `${shiftName} (already used by attendance: ${attendanceName})`;
              } else if (leaveTypeName !== 'Unknown') {
                return `${shiftName} (already used by leave type: ${leaveTypeName})`;
              } else if (holidayName !== 'Unknown') {
                return `${shiftName} (already used by holiday: ${holidayName})`;
              }
              return `${shiftName} (already used)`;
            });
            
            throw new Throw()
              .customCode(400)
              .customMessage(`Selected shifts are already used by other attendances, leave types, or holidays: ${duplicateShifts.join(', ')}`)
              .build();
          }
        }
      }

      // Update mappings relations (Shift, Department, EmploymentType, User)
      if (input?.applicableTo === "Shift") {
        await AttendanceAndShift.destroy({ where: { attendanceUuid: uuid }, transaction });
        if (input?.selectValue?.length) {
          for (const element of input.selectValue) {
            await AttendanceAndShift.create({
              organizationUuid: organizationsUuid,
              attendanceUuid: uuid,
              shiftUuid: element?.value,
            }, { transaction });
          }
        }
      } else if (input?.applicableTo === "Department") {
        await AttendanceAndDepartment.destroy({ where: { attendanceUuid: uuid }, transaction });
        if (input?.selectValue?.length) {
          for (const element of input.selectValue) {
            await AttendanceAndDepartment.create({
              organizationUuid: organizationsUuid,
              attendanceUuid: uuid,
              departmentUuid: element?.value,
            }, { transaction });
          }
        }
      } else if (input?.applicableTo === "Employment Type") {
        await AttendanceAndEmploymentType.destroy({ where: { attendanceUuid: uuid }, transaction });
        if (input?.selectValue?.length) {
          for (const element of input.selectValue) {
            await AttendanceAndEmploymentType.create({
              organizationUuid: organizationsUuid,
              attendanceUuid: uuid,
              employmentTypeUuid: element?.value,
            }, { transaction });
          }
        }
      } else if (input?.applicableTo === "User") {
        await AttendanceAndUser.destroy({ where: { attendanceUuid: uuid }, transaction });
        if (input?.selectValue?.length) {
          for (const element of input.selectValue) {
            await AttendanceAndUser.create({
              organizationUuid: organizationsUuid,
              attendanceUuid: uuid,
              employeeUuid: element?.value,
            }, { transaction });
          }
        }
      }

      // Handle grace period rules and conditions
      const existingRules = await AttendanceGracePeriodRule.findAll({
        where: { attendanceUuid: uuid },
        transaction
      });
      for (const rule of existingRules) {
        await AttendanceGracePeriodRuleCondition.destroy({
          where: { gracePeriodRuleUuid: rule.uuid },
          transaction
        });
      }
      await AttendanceGracePeriodRule.destroy({ where: { attendanceUuid: uuid }, transaction });
      if (input?.gracePeriodPolicy && input?.gracePeriodRules?.length) {
        for (let i = 0; i < input.gracePeriodRules.length; i++) {
          const rule = input.gracePeriodRules[i];
          const graceRule = await AttendanceGracePeriodRule.create({
            organizationUuid: organizationsUuid,
            attendanceUuid: uuid,
            ruleOrder: i + 1,
            deviationType: rule.deviationType,
            deviationCount: rule.deviationCount,
            timePeriod: rule.timePeriod,
            multipleValue: rule.multipleValue,
            multiplePeriod: rule.multiplePeriod,
            deductDays: rule.deductDays,
            leaveTypes: rule.leaveTypes
          }, { transaction });
          if (rule.deviationConditions) {
            const conditionMapping = {
              'lateCheckIn': 'lateCheckIn',
              'earlyCheckOut': 'earlyCheckOut',
              'lessWorkingHours': 'lessWorkingHours',
              'lessCoreHours': 'lessCoreHours'
            };
            for (const [condKey, condData] of Object.entries(rule.deviationConditions)) {
              if (condData?.enabled) {
                await AttendanceGracePeriodRuleCondition.create({
                  organizationUuid: organizationsUuid,
                  gracePeriodRuleUuid: graceRule.uuid,
                  conditionType: conditionMapping[condKey] || condKey,
                  enabled: condData.enabled,
                  time: condData.time
                }, { transaction });
              }
            }
          }
        }
      }

      await transaction.commit();
      return `success update ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteAttendance(organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingAttendance = await Attendance.findByPk(uuid, { transaction });
      if (!existingAttendance) {
        throw new Throw()
          .customCode(404)
          .customMessage("Attendance Not Found")
          .build();
      }

      // Delete all associations linked to this attendance
      await AttendanceAndShift.destroy({
        where: { attendanceUuid: uuid },
        transaction
      });

      await AttendanceAndDepartment.destroy({
        where: { attendanceUuid: uuid },
        transaction
      });

      await AttendanceAndEmploymentType.destroy({
        where: { attendanceUuid: uuid },
        transaction
      });

      await AttendanceAndUser.destroy({
        where: { attendanceUuid: uuid },
        transaction
      });

      // Delete all grace period rules and their conditions
      const gracePeriodRules = await AttendanceGracePeriodRule.findAll({
        where: { attendanceUuid: uuid },
        transaction
      });

      for (const rule of gracePeriodRules) {
        await AttendanceGracePeriodRuleCondition.destroy({
          where: { gracePeriodRuleUuid: rule.uuid },
          transaction
        });
      }

      await AttendanceGracePeriodRule.destroy({
        where: { attendanceUuid: uuid },
        transaction
      });

      // Finally delete the attendance record
      await existingAttendance.destroy({ transaction });

      await transaction.commit();
      return `success delete ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
  
  static async createLeaveTypes(input, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      // Validasi effectiveDate
      if (input.effectiveDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const effectiveDateFormatted = dayjs(input.effectiveDate).format('YYYY-MM-DD');
        
        if (effectiveDateFormatted < today) {
          throw new Throw()
            .customCode(400)
            .customMessage("Effective date cannot be a past day. Please select today or a future date")
            .build();
        }
      }

      // Validasi expiryDate
      if (input.hasExpiryDate && input.expiryDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const expiryDateFormatted = dayjs(input.expiryDate).format('YYYY-MM-DD');
        
        if (expiryDateFormatted < today) {
          throw new Throw()
            .customCode(400)
            .customMessage("Expiry date cannot be a past day. Please select today or a future date")
            .build();
        }
      }

      // Validasi shift duplikat untuk criteria-based employees
      if (input.applicableTo === 'criteria-based' && input.criteriaBasedEmployees?.length > 0) {
        const shiftCriteria = input.criteriaBasedEmployees.find(c => c.field === "Shift");
        if (shiftCriteria && shiftCriteria.value?.length > 0) {
          const shiftUuids = shiftCriteria.value.map(s => s.value).filter(Boolean);
          
          if (shiftUuids.length > 0) {
            // Cek apakah shift sudah digunakan oleh leave type lain
            const existingShifts = await CriteriaBasedEmployees.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypes,
                  as: 'leaveType',
                  attributes: ['uuid', 'leaveName']
                }
              ],
              transaction
            });

            if (existingShifts.length > 0) {
              const duplicateShifts = existingShifts.map(es => {
                const shiftName = es.Shift?.shiftName || 'Unknown';
                const leaveName = es.leaveType?.leaveName || 'Unknown';
                return `${shiftName} (already used by leave type: ${leaveName})`;
              });
              
              throw new Throw()
                .customCode(400)
                .customMessage(`Selected shifts are already used by other leave types: ${duplicateShifts.join(', ')}`)
                .build();
            }
          }
        }
      }

      // Step 0: Helper function - check if date is today
      const isToday = (date) => {
        const now = dayjs().tz('Asia/Jakarta');
        const compareDate = dayjs(date).tz('Asia/Jakarta');
        return compareDate.format('YYYY-MM-DD') === now.format('YYYY-MM-DD');
      };

      // Step 0b: Check if expiryDate is today - auto disable
      // if (input.hasExpiryDate && input.expiryDate && isToday(input.expiryDate)) {
      //   input.isActive = false;
      //   input.expiryDate = null;
      //   input.hasExpiryDate = false;
      // }

      // Step 1: Create LeaveType utama
      const newestLeaveType = await LeaveTypes.create({
        organizationUuid: organizationsUuid,
        leaveName: input.leaveName,
        code: input.code,
        selectType: input.selectType,
        description: input.description,
        leaveAllocation: input.leaveAllocation,
        leaveDays: input.leaveDays,
        proRateBalance: input.proRateBalance,
        resetLeaveBalance: input.resetLeaveBalance,
        resetFrequency: input.resetFrequency,
        carryForwardUnused: input.carryForwardUnused,
        maxCarryForwardDays: input.maxCarryForwardDays,
        encashRemaining: input.encashRemaining,
        maxEncashmentDays: input.maxEncashmentDays,
        allowNegativeBalance: input.allowNegativeBalance,
        negativeBalanceType: input.negativeBalanceType,
        allowPastDates: input.allowPastDates,
        pastDateLimit: input.pastDateLimit,
        pastDaysLimit: input.pastDaysLimit,
        allowFutureDates: input.allowFutureDates,
        futureDateLimit: input.futureDateLimit,
        futureDaysLimit: input.futureDaysLimit,
        applicableTo: input.applicableTo,
        postponeLeaveCredits: input.postponeLeaveCredits,
        postponeDays: input.postponeDays,
        postponePeriod: input.postponePeriod,
        hasExpiryDate: input.hasExpiryDate,
        expiryDate: input.expiryDate,
        isActive: true,
      }, { transaction });

      // Step 2: Handle effective date
      if (input.effectiveDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const effectiveDateFormatted = dayjs(input.effectiveDate).format('YYYY-MM-DD');
        
        // Kalo effectiveDate bukan hari ini, create plan
        if (effectiveDateFormatted !== today) {
          await EffectiveDayLeaveTypesPlan.create({
            organizationUuid: organizationsUuid,
            leaveTypesUuid: newestLeaveType.uuid,
            leaveName: input.leaveName,
            code: input.code,
            selectType: input.selectType,
            description: input.description,
            leaveAllocation: input.leaveAllocation,
            leaveDays: input.leaveDays,
            proRateBalance: input.proRateBalance,
            resetLeaveBalance: input.resetLeaveBalance,
            resetFrequency: input.resetFrequency,
            carryForwardUnused: input.carryForwardUnused,
            maxCarryForwardDays: input.maxCarryForwardDays,
            encashRemaining: input.encashRemaining,
            maxEncashmentDays: input.maxEncashmentDays,
            allowNegativeBalance: input.allowNegativeBalance,
            negativeBalanceType: input.negativeBalanceType,
            allowPastDates: input.allowPastDates,
            pastDateLimit: input.pastDateLimit,
            pastDaysLimit: input.pastDaysLimit,
            allowFutureDates: input.allowFutureDates,
            futureDateLimit: input.futureDateLimit,
            futureDaysLimit: input.futureDaysLimit,
            applicableTo: input.applicableTo,
            postponeLeaveCredits: input.postponeLeaveCredits,
            postponeDays: input.postponeDays,
            postponePeriod: input.postponePeriod,
            hasExpiryDate: input.hasExpiryDate,
            expiryDate: input.expiryDate,
            isActive: true,
            effectiveDate: input.effectiveDate,
          }, { transaction });
        }
      }

      // Step 3: Handle criteria based employees
      if (input.applicableTo === 'criteria-based' && input.criteriaBasedEmployees?.length > 0) {
        for (const criteria of input.criteriaBasedEmployees) {
          
          if (criteria.field === "Shift") {
            for (const shift of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: newestLeaveType.uuid,
                field: criteria.field,
                shiftUuid: shift.value,
                cityId: null,
                departmentUuid: null,
                designationUuid: null,
                genderValue: null
              }, { transaction });
            }
          }

          if (criteria.field === "Locations") {
            for (const location of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: newestLeaveType.uuid,
                field: criteria.field,
                shiftUuid: null,
                cityId: location.value,
                departmentUuid: null,
                designationUuid: null,
                genderValue: null
              }, { transaction });
            }
          }

          if (criteria.field === "Departments") {
            for (const department of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: newestLeaveType.uuid,
                field: criteria.field,
                shiftUuid: null,
                cityId: null,
                departmentUuid: department.value,
                designationUuid: null,
                genderValue: null
              }, { transaction });
            }
          }

          if (criteria.field === "Designations") {
            for (const designation of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: newestLeaveType.uuid,
                field: criteria.field,
                shiftUuid: null,
                cityId: null,
                departmentUuid: null,
                designationUuid: designation.value,
                genderValue: null
              }, { transaction });
            }
          }

          if (criteria.field === "Gender") {
            for (const gender of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: newestLeaveType.uuid,
                field: criteria.field,
                shiftUuid: null,
                cityId: null,
                departmentUuid: null,
                designationUuid: null,
                genderValue: gender.value
              }, { transaction });
            }
          }
        }
      }

      // Step 4: Commit transaction
      await transaction.commit();
      return `success create ${type}`;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async updateLeaveTypes(input, organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      // Validasi effectiveDate
      if (input.effectiveDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const effectiveDateFormatted = dayjs(input.effectiveDate).format('YYYY-MM-DD');
        
        if (effectiveDateFormatted < today) {
          throw new Throw()
            .customCode(400)
            .customMessage("Effective date cannot be a past day. Please select today or a future date")
            .build();
        }
      }

      // Validasi expiryDate
      if (input.hasExpiryDate && input.expiryDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const expiryDateFormatted = dayjs(input.expiryDate).format('YYYY-MM-DD');
        
        if (expiryDateFormatted < today) {
          throw new Throw()
            .customCode(400)
            .customMessage("Expiry date cannot be a past day. Please select today or a future date")
            .build();
        }
      }

      // Step 1: Find existing leave type
      const existingLeaveType = await LeaveTypes.findByPk(uuid, { transaction });
      if (!existingLeaveType) {
        throw new Error("Leave Type Not Found");
      }

      // Validasi shift duplikat untuk criteria-based employees (exclude current leave type)
      if (input.applicableTo === 'criteria-based' && input.criteriaBasedEmployees?.length > 0) {
        const shiftCriteria = input.criteriaBasedEmployees.find(c => c.field === "Shift");
        if (shiftCriteria && shiftCriteria.value?.length > 0) {
          const shiftUuids = shiftCriteria.value.map(s => s.value).filter(Boolean);
          
          if (shiftUuids.length > 0) {
            // Cek apakah shift sudah digunakan oleh leave type lain (exclude current leave type)
            const existingShifts = await CriteriaBasedEmployees.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids },
                leaveTypeUuid: { [Op.ne]: uuid } // Exclude current leave type
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypes,
                  as: 'leaveType',
                  attributes: ['uuid', 'leaveName']
                }
              ],
              transaction
            });

            if (existingShifts.length > 0) {
              const duplicateShifts = existingShifts.map(es => {
                const shiftName = es.Shift?.shiftName || 'Unknown';
                const leaveName = es.leaveType?.leaveName || 'Unknown';
                return `${shiftName} (already used by leave type: ${leaveName})`;
              });
              
              throw new Throw()
                .customCode(400)
                .customMessage(`Selected shifts are already used by other leave types: ${duplicateShifts.join(', ')}`)
                .build();
            }
          }
        }
      }

      // Step 2: Helper function - check if date is today
      const isToday = (date) => {
        const now = dayjs().tz('Asia/Jakarta');
        const compareDate = dayjs(date).tz('Asia/Jakarta');
        return compareDate.format('YYYY-MM-DD') === now.format('YYYY-MM-DD');
      };

      // Step 2b: Check if expiryDate is today - auto disable leave type LANGSUNG
      if (input.hasExpiryDate && input.expiryDate && isToday(input.expiryDate)) {
        await existingLeaveType.update({
          isActive: false,
          expiryDate: null,
          hasExpiryDate: false
        }, { transaction });
        
        // Update input juga biar ga bentrok sama logic dibawah
        input.isActive = false;
        input.expiryDate = null;
        input.hasExpiryDate = false;
      }

      // Step 3: Handle effective date logic
      if (input.effectiveDate) {
        // Step 3a: Check if effectiveDate is TODAY
        if (isToday(input.effectiveDate)) {
          // Get data from EffectiveDayLeaveTypesPlan (if exists)
          const existingPlan = await EffectiveDayLeaveTypesPlan.findOne({
            where: { leaveTypesUuid: uuid },
            transaction
          });

          // Apply plan data ke LeaveTypes
          await existingLeaveType.update({
            leaveName: (existingPlan?.leaveName || input.leaveName) || existingLeaveType.leaveName,
            code: (existingPlan?.code || input.code) || existingLeaveType.code,
            selectType: (existingPlan?.selectType || input.selectType) || existingLeaveType.selectType,
            description: (existingPlan?.description || input.description) || existingLeaveType.description,
            leaveAllocation: (existingPlan?.leaveAllocation || input.leaveAllocation) || existingLeaveType.leaveAllocation,
            leaveDays: (existingPlan?.leaveDays || input.leaveDays) || existingLeaveType.leaveDays,
            proRateBalance: existingPlan?.proRateBalance !== undefined ? existingPlan.proRateBalance : (input.proRateBalance !== undefined ? input.proRateBalance : existingLeaveType.proRateBalance),
            resetLeaveBalance: existingPlan?.resetLeaveBalance !== undefined ? existingPlan.resetLeaveBalance : (input.resetLeaveBalance !== undefined ? input.resetLeaveBalance : existingLeaveType.resetLeaveBalance),
            resetFrequency: (existingPlan?.resetFrequency || input.resetFrequency) || existingLeaveType.resetFrequency,
            carryForwardUnused: existingPlan?.carryForwardUnused !== undefined ? existingPlan.carryForwardUnused : (input.carryForwardUnused !== undefined ? input.carryForwardUnused : existingLeaveType.carryForwardUnused),
            maxCarryForwardDays: (existingPlan?.maxCarryForwardDays || input.maxCarryForwardDays) || existingLeaveType.maxCarryForwardDays,
            encashRemaining: existingPlan?.encashRemaining !== undefined ? existingPlan.encashRemaining : (input.encashRemaining !== undefined ? input.encashRemaining : existingLeaveType.encashRemaining),
            maxEncashmentDays: (existingPlan?.maxEncashmentDays || input.maxEncashmentDays) || existingLeaveType.maxEncashmentDays,
            allowNegativeBalance: existingPlan?.allowNegativeBalance !== undefined ? existingPlan.allowNegativeBalance : (input.allowNegativeBalance !== undefined ? input.allowNegativeBalance : existingLeaveType.allowNegativeBalance),
            negativeBalanceType: (existingPlan?.negativeBalanceType || input.negativeBalanceType) || existingLeaveType.negativeBalanceType,
            allowPastDates: existingPlan?.allowPastDates !== undefined ? existingPlan.allowPastDates : (input.allowPastDates !== undefined ? input.allowPastDates : existingLeaveType.allowPastDates),
            pastDateLimit: (existingPlan?.pastDateLimit || input.pastDateLimit) || existingLeaveType.pastDateLimit,
            pastDaysLimit: (existingPlan?.pastDaysLimit || input.pastDaysLimit) || existingLeaveType.pastDaysLimit,
            allowFutureDates: existingPlan?.allowFutureDates !== undefined ? existingPlan.allowFutureDates : (input.allowFutureDates !== undefined ? input.allowFutureDates : existingLeaveType.allowFutureDates),
            futureDateLimit: (existingPlan?.futureDateLimit || input.futureDateLimit) || existingLeaveType.futureDateLimit,
            futureDaysLimit: (existingPlan?.futureDaysLimit || input.futureDaysLimit) || existingLeaveType.futureDaysLimit,
            applicableTo: (existingPlan?.applicableTo || input.applicableTo) || existingLeaveType.applicableTo,
            postponeLeaveCredits: existingPlan?.postponeLeaveCredits !== undefined ? existingPlan.postponeLeaveCredits : (input.postponeLeaveCredits !== undefined ? input.postponeLeaveCredits : existingLeaveType.postponeLeaveCredits),
            postponeDays: (existingPlan?.postponeDays || input.postponeDays) || existingLeaveType.postponeDays,
            postponePeriod: (existingPlan?.postponePeriod || input.postponePeriod) || existingLeaveType.postponePeriod,
            hasExpiryDate: existingPlan?.hasExpiryDate !== undefined ? existingPlan.hasExpiryDate : (input.hasExpiryDate !== undefined ? input.hasExpiryDate : existingLeaveType.hasExpiryDate),
            expiryDate: (existingPlan?.expiryDate || input.expiryDate) || existingLeaveType.expiryDate,
            isActive: existingPlan?.isActive !== undefined ? existingPlan.isActive : (input.isActive !== undefined ? input.isActive : existingLeaveType.isActive)
          }, { transaction });

          // Destroy EffectiveDayLeaveTypesPlan kalo ada
          if (existingPlan) {
            await EffectiveDayLeaveTypesPlan.destroy({
              where: { uuid: existingPlan.uuid },
              transaction
            });
          }
        } else {
          // Step 3b: effectiveDate != today: update/create plan
          const existingPlan = await EffectiveDayLeaveTypesPlan.findOne({
            where: { leaveTypesUuid: uuid },
            transaction
          });

          if (existingPlan) {
            // Update existing plan
            await existingPlan.update({
              leaveName: input.leaveName,
              code: input.code,
              selectType: input.selectType,
              description: input.description,
              leaveAllocation: input.leaveAllocation,
              leaveDays: input.leaveDays,
              proRateBalance: input.proRateBalance,
              resetLeaveBalance: input.resetLeaveBalance,
              resetFrequency: input.resetFrequency,
              carryForwardUnused: input.carryForwardUnused,
              maxCarryForwardDays: input.maxCarryForwardDays,
              encashRemaining: input.encashRemaining,
              maxEncashmentDays: input.maxEncashmentDays,
              allowNegativeBalance: input.allowNegativeBalance,
              negativeBalanceType: input.negativeBalanceType,
              allowPastDates: input.allowPastDates,
              pastDateLimit: input.pastDateLimit,
              pastDaysLimit: input.pastDaysLimit,
              allowFutureDates: input.allowFutureDates,
              futureDateLimit: input.futureDateLimit,
              futureDaysLimit: input.futureDaysLimit,
              applicableTo: input.applicableTo,
              postponeLeaveCredits: input.postponeLeaveCredits,
              postponeDays: input.postponeDays,
              postponePeriod: input.postponePeriod,
              hasExpiryDate: input.hasExpiryDate,
              expiryDate: input.expiryDate,
              effectiveDate: input.effectiveDate
            }, { transaction });
          } else {
            // Create new plan
            await EffectiveDayLeaveTypesPlan.create({
              organizationUuid: organizationsUuid,
              leaveTypesUuid: existingLeaveType.uuid,
              leaveName: input.leaveName,
              code: input.code,
              selectType: input.selectType,
              description: input.description,
              leaveAllocation: input.leaveAllocation,
              leaveDays: input.leaveDays,
              proRateBalance: input.proRateBalance,
              resetLeaveBalance: input.resetLeaveBalance,
              resetFrequency: input.resetFrequency,
              carryForwardUnused: input.carryForwardUnused,
              maxCarryForwardDays: input.maxCarryForwardDays,
              encashRemaining: input.encashRemaining,
              maxEncashmentDays: input.maxEncashmentDays,
              allowNegativeBalance: input.allowNegativeBalance,
              negativeBalanceType: input.negativeBalanceType,
              allowPastDates: input.allowPastDates,
              pastDateLimit: input.pastDateLimit,
              pastDaysLimit: input.pastDaysLimit,
              allowFutureDates: input.allowFutureDates,
              futureDateLimit: input.futureDateLimit,
              futureDaysLimit: input.futureDaysLimit,
              applicableTo: input.applicableTo,
              postponeLeaveCredits: input.postponeLeaveCredits,
              postponeDays: input.postponeDays,
              postponePeriod: input.postponePeriod,
              hasExpiryDate: input.hasExpiryDate,
              expiryDate: input.expiryDate,
              isActive: true,
              effectiveDate: input.effectiveDate
            }, { transaction });
          }
        }
      } else {
        // Step 3c: No effectiveDate - update LeaveTypes directly
        await existingLeaveType.update({
          leaveName: input.leaveName,
          code: input.code,
          selectType: input.selectType,
          description: input.description,
          leaveAllocation: input.leaveAllocation,
          leaveDays: input.leaveDays,
          proRateBalance: input.proRateBalance,
          resetLeaveBalance: input.resetLeaveBalance,
          resetFrequency: input.resetFrequency,
          carryForwardUnused: input.carryForwardUnused,
          maxCarryForwardDays: input.maxCarryForwardDays,
          encashRemaining: input.encashRemaining,
          maxEncashmentDays: input.maxEncashmentDays,
          allowNegativeBalance: input.allowNegativeBalance,
          negativeBalanceType: input.negativeBalanceType,
          allowPastDates: input.allowPastDates,
          pastDateLimit: input.pastDateLimit,
          pastDaysLimit: input.pastDaysLimit,
          allowFutureDates: input.allowFutureDates,
          futureDateLimit: input.futureDateLimit,
          futureDaysLimit: input.futureDaysLimit,
          applicableTo: input.applicableTo,
          postponeLeaveCredits: input.postponeLeaveCredits,
          postponeDays: input.postponeDays,
          postponePeriod: input.postponePeriod,
          hasExpiryDate: input.hasExpiryDate,
          expiryDate: input.expiryDate,
          isActive: input.isActive
        }, { transaction });
      }

      // Step 4: Delete existing criteria
      await CriteriaBasedEmployees.destroy({
        where: { leaveTypeUuid: uuid },
        transaction
      });

      // Step 5: Create new criteria
      if (input.applicableTo === 'criteria-based' && input.criteriaBasedEmployees?.length > 0) {
        for (const criteria of input.criteriaBasedEmployees) {
          
          if (criteria.field === "Shift") {
            for (const shift of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: uuid,
                field: criteria.field,
                shiftUuid: shift.value,
                cityId: null,
                departmentUuid: null,
                designationUuid: null,
                genderValue: null
              }, { transaction });
            }
          }

          if (criteria.field === "Locations") {
            for (const location of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: uuid,
                field: criteria.field,
                shiftUuid: null,
                cityId: location.value,
                departmentUuid: null,
                designationUuid: null,
                genderValue: null
              }, { transaction });
            }
          }

          if (criteria.field === "Departments") {
            for (const department of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: uuid,
                field: criteria.field,
                shiftUuid: null,
                cityId: null,
                departmentUuid: department.value,
                designationUuid: null,
                genderValue: null
              }, { transaction });
            }
          }

          if (criteria.field === "Designations") {
            for (const designation of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: uuid,
                field: criteria.field,
                shiftUuid: null,
                cityId: null,
                departmentUuid: null,
                designationUuid: designation.value,
                genderValue: null
              }, { transaction });
            }
          }

          if (criteria.field === "Gender") {
            for (const gender of criteria.value) {
              await CriteriaBasedEmployees.create({
                organizationUuid: organizationsUuid,
                leaveTypeUuid: uuid,
                field: criteria.field,
                shiftUuid: null,
                cityId: null,
                departmentUuid: null,
                designationUuid: null,
                genderValue: gender.value
              }, { transaction });
            }
          }
        }
      }

      // Step 6: Commit transaction
      await transaction.commit();
      return `success update ${type}`;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteLeaveTypes(organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      // Step 1: Find existing leave type
      const existingLeaveType = await LeaveTypes.findByPk(uuid, { transaction });
      if (!existingLeaveType) {
        throw new Error("Leave Type Not Found");
      }
      
      // Step 2: Delete EffectiveDayLeaveTypesPlan related
      await EffectiveDayLeaveTypesPlan.destroy({
        where: { leaveTypesUuid: uuid },
        transaction
      });
      
      // Step 3: Delete criteria-based employees
      await CriteriaBasedEmployees.destroy({
        where: { leaveTypeUuid: uuid },
        transaction
      });
      
      // Step 4: Delete the leave type itself
      await existingLeaveType.destroy({ transaction });
      
      // Step 5: Commit transaction
      await transaction.commit();
      return `success delete ${type}`;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createAttendanceBreak(input, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      if (input.effectiveDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const effectiveDateFormatted = dayjs(input.effectiveDate).format('YYYY-MM-DD');
        
        if (effectiveDateFormatted < today) {
          throw new Throw()
            .customCode(400)
            .customMessage("Effective date cannot be a past day. Please select today or a future date")
            .build();
        }
      }

      // Validasi shift duplikat untuk applicableFor
      if (input.applicableFor && input.applicableFor.length > 0) {
        const shiftCriteria = input.applicableFor.find(c => c.field === "Shift");
        if (shiftCriteria && shiftCriteria.value?.length > 0) {
          const shiftUuids = shiftCriteria.value.map(s => s.value).filter(Boolean);
          
          if (shiftUuids.length > 0) {
            // Cek apakah shift sudah digunakan oleh attendance-break lain
            const existingBreakShifts = await AttendanceBreakApplicableShift.findAll({
              where: {
                organizationUuid: organizationsUuid,
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: AttendanceBreak,
                  as: 'attendanceBreak',
                  attributes: ['uuid', 'name']
                }
              ],
              transaction
            });

            // Cek apakah shift sudah digunakan oleh attendance
            const existingAttendanceShifts = await AttendanceAndShift.findAll({
              where: {
                organizationUuid: organizationsUuid,
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: Attendance,
                  attributes: ['uuid', 'settingsName']
                }
              ],
              transaction
            });

            // Cek apakah shift sudah digunakan oleh leave-types biasa
            const existingLeaveTypeShifts = await CriteriaBasedEmployees.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypes,
                  as: 'leaveType',
                  attributes: ['uuid', 'leaveName']
                }
              ],
              transaction
            });

            // Cek apakah shift sudah digunakan oleh leave-type-holiday
            const existingHolidayShifts = await LeaveTypeHolidayApplicableFor.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  as: 'shift',
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypeHoliday,
                  as: 'leaveTypeHoliday',
                  attributes: ['uuid', 'name']
                }
              ],
              transaction
            });

            const allDuplicates = [...existingBreakShifts, ...existingAttendanceShifts, ...existingLeaveTypeShifts, ...existingHolidayShifts];

            if (allDuplicates.length > 0) {
              const duplicateShifts = allDuplicates.map(item => {
                const shiftName = item.shift?.shiftName || item.Shift?.shiftName || 'Unknown';
                const breakName = item.attendanceBreak?.name || 'Unknown';
                const attendanceName = item.Attendance?.settingsName || 'Unknown';
                const leaveTypeName = item.leaveType?.leaveName || 'Unknown';
                const holidayName = item.leaveTypeHoliday?.name || 'Unknown';
                
                if (breakName !== 'Unknown') {
                  return `${shiftName} (already used by attendance break: ${breakName})`;
                } else if (attendanceName !== 'Unknown') {
                  return `${shiftName} (already used by attendance: ${attendanceName})`;
                } else if (leaveTypeName !== 'Unknown') {
                  return `${shiftName} (already used by leave type: ${leaveTypeName})`;
                } else if (holidayName !== 'Unknown') {
                  return `${shiftName} (already used by holiday: ${holidayName})`;
                }
                return `${shiftName} (already used)`;
              });
              
              throw new Throw()
                .customCode(400)
                .customMessage(`Selected shifts are already used by other attendance breaks, attendances, leave types, or holidays: ${duplicateShifts.join(', ')}`)
                .build();
            }
          }
        }
      }

      const newestAttendanceBreak = await AttendanceBreak.create({
        organizationUuid: organizationsUuid,
        name: input.name,
        color: input.color,
        icon: input.icon,
        type: input.type,
        fromTime: input.fromTime,
        toTime: input.toTime,
        isActive: true
      }, { transaction });

       if(input.effectiveDate){
        const today = dayjs().format('YYYY-MM-DD');
        const effectiveDateFormatted = dayjs(input.effectiveDate).format('YYYY-MM-DD');
        
        // Only create EffectiveDayBreakPlan if effectiveDate is NOT today
        if(effectiveDateFormatted !== today) {
          await EffectiveDayBreakPlan.create({
            organizationUuid: organizationsUuid,
            name: input.name,
            color: input.color,
            icon: input.icon,
            type: input.type,
            fromTime: input.fromTime,
            toTime: input.toTime,
            isActive: true,
            attendanceBreakUuid: newestAttendanceBreak?.uuid,
            effectiveDate: input.effectiveDate,
          }, { transaction });
        }
      }

      if (input.applicableFor && input.applicableFor.length > 0) {
        for (const criteria of input.applicableFor) {
          if (criteria.field === 'Shift' && criteria.value && criteria.value.length > 0) {
            for (const shiftItem of criteria.value) {
              await AttendanceBreakApplicableShift.create({
                organizationUuid: organizationsUuid,
                attendanceBreakUuid: newestAttendanceBreak.uuid,
                shiftUuid: shiftItem.value
              }, { transaction });
            }
          }
        }
      }

      await transaction.commit();
      return `success create ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async updateAttendanceBreak(input, organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      if (input.effectiveDate) {
        const today = dayjs().format('YYYY-MM-DD');
        const effectiveDateFormatted = dayjs(input.effectiveDate).format('YYYY-MM-DD');
        
        if (effectiveDateFormatted < today) {
          throw new Throw()
            .customCode(400)
            .customMessage("Effective date cannot be a past day. Please select today or a future date")
            .build();
        }
      }

      const existingAttendanceBreak = await AttendanceBreak.findByPk(uuid, { transaction });
      if (!existingAttendanceBreak) {
        throw new Error("Attendance Break Not Found");
      }

      // Helper function: check if date is today
      const isToday = (date) => {
        const now = dayjs().tz('Asia/Jakarta');
        const compareDate = dayjs(date).tz('Asia/Jakarta');
        return compareDate.format('YYYY-MM-DD') === now.format('YYYY-MM-DD');
      };

      // Cek apakah ada effectiveDate
      if (input.effectiveDate) {
        // Cek apakah effectiveDate == today
        if (isToday(input.effectiveDate)) {
          // Ambil data dari EffectiveDayBreakPlan (kalo ada)
          const existingPlan = await EffectiveDayBreakPlan.findOne({
            where: { attendanceBreakUuid: uuid },
            transaction
          });

          // Replace AttendanceBreak dengan data dari EffectiveDayBreakPlan (atau dari input kalo plan ga ada)
          await existingAttendanceBreak.update({
            name: (existingPlan?.name || input.name) || existingAttendanceBreak.name,
            color: (existingPlan?.color || input.color) || existingAttendanceBreak.color,
            icon: (existingPlan?.icon || input.icon) || existingAttendanceBreak.icon,
            type: (existingPlan?.type || input.type) || existingAttendanceBreak.type,
            fromTime: (existingPlan?.fromTime || input.fromTime) || existingAttendanceBreak.fromTime,
            toTime: (existingPlan?.toTime || input.toTime) || existingAttendanceBreak.toTime,
            isActive: existingPlan?.isActive !== undefined ? existingPlan.isActive : 
                      (input.isActive !== undefined ? input.isActive : existingAttendanceBreak.isActive)
          }, { transaction });

          // Destroy EffectiveDayBreakPlan kalo ada
          if (existingPlan) {
            await EffectiveDayBreakPlan.destroy({
              where: { uuid: existingPlan.uuid },
              transaction
            });
          }
        } else {
          // effectiveDate != today: update/create EffectiveDayBreakPlan
          const existingPlan = await EffectiveDayBreakPlan.findOne({
            where: { attendanceBreakUuid: uuid },
            transaction
          });

          if (existingPlan) {
            // Update existing plan
            await existingPlan.update({
              name: input.name,
              color: input.color,
              icon: input.icon,
              type: input.type,
              fromTime: input.fromTime,
              toTime: input.toTime,
              effectiveDate: input.effectiveDate
            }, { transaction });
          } else {
            // Create new plan
            await EffectiveDayBreakPlan.create({
              organizationUuid: organizationsUuid,
              name: input.name,
              color: input.color,
              icon: input.icon,
              type: input.type,
              fromTime: input.fromTime,
              toTime: input.toTime,
              isActive: true,
              attendanceBreakUuid: existingAttendanceBreak.uuid,
              effectiveDate: input.effectiveDate
            }, { transaction });
          }
        }
      } else {
        // Enggak ada effectiveDate: update existingAttendanceBreak
        await existingAttendanceBreak.update({
          name: input.name,
          color: input.color,
          icon: input.icon,
          type: input.type,
          fromTime: input.fromTime,
          toTime: input.toTime,
        }, { transaction });
      }

      // Validasi shift duplikat untuk update (exclude current attendance-break)
      if (input.applicableFor && input.applicableFor.length > 0) {
        const shiftCriteria = input.applicableFor.find(c => c.field === "Shift");
        if (shiftCriteria && shiftCriteria.value?.length > 0) {
          const shiftUuids = shiftCriteria.value.map(s => s.value).filter(Boolean);
          
          if (shiftUuids.length > 0) {
            // Cek apakah shift sudah digunakan oleh attendance-break lain (exclude current break)
            const existingBreakShifts = await AttendanceBreakApplicableShift.findAll({
              where: {
                organizationUuid: organizationsUuid,
                shiftUuid: { [Op.in]: shiftUuids },
                attendanceBreakUuid: { [Op.ne]: uuid } // Exclude current attendance-break
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: AttendanceBreak,
                  as: 'attendanceBreak',
                  attributes: ['uuid', 'name']
                }
              ],
              transaction
            });

            // Cek apakah shift sudah digunakan oleh attendance
            const existingAttendanceShifts = await AttendanceAndShift.findAll({
              where: {
                organizationUuid: organizationsUuid,
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: Attendance,
                  attributes: ['uuid', 'settingsName']
                }
              ],
              transaction
            });

            // Cek apakah shift sudah digunakan oleh leave-types biasa
            const existingLeaveTypeShifts = await CriteriaBasedEmployees.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypes,
                  as: 'leaveType',
                  attributes: ['uuid', 'leaveName']
                }
              ],
              transaction
            });

            // Cek apakah shift sudah digunakan oleh leave-type-holiday
            const existingHolidayShifts = await LeaveTypeHolidayApplicableFor.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  as: 'shift',
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypeHoliday,
                  as: 'leaveTypeHoliday',
                  attributes: ['uuid', 'name']
                }
              ],
              transaction
            });

            const allDuplicates = [...existingBreakShifts, ...existingAttendanceShifts, ...existingLeaveTypeShifts, ...existingHolidayShifts];

            if (allDuplicates.length > 0) {
              const duplicateShifts = allDuplicates.map(item => {
                const shiftName = item.shift?.shiftName || item.Shift?.shiftName || 'Unknown';
                const breakName = item.attendanceBreak?.name || 'Unknown';
                const attendanceName = item.Attendance?.settingsName || 'Unknown';
                const leaveTypeName = item.leaveType?.leaveName || 'Unknown';
                const holidayName = item.leaveTypeHoliday?.name || 'Unknown';
                
                if (breakName !== 'Unknown') {
                  return `${shiftName} (already used by attendance break: ${breakName})`;
                } else if (attendanceName !== 'Unknown') {
                  return `${shiftName} (already used by attendance: ${attendanceName})`;
                } else if (leaveTypeName !== 'Unknown') {
                  return `${shiftName} (already used by leave type: ${leaveTypeName})`;
                } else if (holidayName !== 'Unknown') {
                  return `${shiftName} (already used by holiday: ${holidayName})`;
                }
                return `${shiftName} (already used)`;
              });
              
              throw new Throw()
                .customCode(400)
                .customMessage(`Selected shifts are already used by other attendance breaks, attendances, leave types, or holidays: ${duplicateShifts.join(', ')}`)
                .build();
            }
          }
        }
      }

      // Delete existing applicable shifts
      await AttendanceBreakApplicableShift.destroy({
        where: { attendanceBreakUuid: uuid },
        transaction
      });

      // Create new applicable shifts
      if (input.applicableFor && input.applicableFor.length > 0) {
        for (const criteria of input.applicableFor) {
          if (criteria.field === 'Shift' && criteria.value && criteria.value.length > 0) {
            for (const shiftItem of criteria.value) {
              await AttendanceBreakApplicableShift.create({
                organizationUuid: organizationsUuid,
                attendanceBreakUuid: uuid,
                shiftUuid: shiftItem.value
              }, { transaction });
            }
          }
        }
      }

      await transaction.commit();
      return `success update ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteAttendanceBreak(organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingAttendanceBreak = await AttendanceBreak.findByPk(uuid, { transaction });
      if (!existingAttendanceBreak) {
        throw new Error("Attendance Break Not Found");
      }
      
      // Delete EffectiveDayBreakPlan related
      await EffectiveDayBreakPlan.destroy({
        where: { attendanceBreakUuid: uuid },
        transaction
      });

      // Delete applicable shifts
      await AttendanceBreakApplicableShift.destroy({
        where: { attendanceBreakUuid: uuid },
        transaction
      });
      
      // Delete the attendance break itself
      await existingAttendanceBreak.destroy({ transaction });
      
      await transaction.commit();
      return `success delete ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createLeaveTypeHoliday(input, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      const inputStartDate = input.startDate;
      const inputEndDate = input.endDate;

      const existingHoliday = await LeaveTypeHoliday.findOne({
        where: {
          organizationUuid: organizationsUuid,
          [LeaveTypeHoliday.sequelize.Sequelize.Op.or]: [
            LeaveTypeHoliday.sequelize.literal(`DATE("startDate") = '${inputStartDate}'`),
            LeaveTypeHoliday.sequelize.literal(`DATE("endDate") = '${inputEndDate}'`)
          ]
        },
        transaction,
      });

      if (existingHoliday) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Holiday already exists for date range ${inputStartDate} to ${inputEndDate}: "${existingHoliday.name}". Cannot create duplicate holiday on the same dates.`)
          .build();
      }

      // Validasi shift duplikat untuk applicableFor
      if (input.applicableFor && input.applicableFor.length > 0) {
        const shiftCriteria = input.applicableFor.find(c => c.field === "Shift");
        if (shiftCriteria && shiftCriteria.value?.length > 0) {
          const shiftUuids = shiftCriteria.value.map(s => s.value).filter(Boolean);
          
          if (shiftUuids.length > 0) {
            // Cek apakah shift sudah digunakan oleh leave-type-holiday lain
            const existingHolidayShifts = await LeaveTypeHolidayApplicableFor.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  as: 'shift',
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypeHoliday,
                  as: 'leaveTypeHoliday',
                  attributes: ['uuid', 'name']
                }
              ],
              transaction
            });

            // Cek apakah shift sudah digunakan oleh leave-types biasa
            const existingLeaveTypeShifts = await CriteriaBasedEmployees.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypes,
                  as: 'leaveType',
                  attributes: ['uuid', 'leaveName']
                }
              ],
              transaction
            });

            const allDuplicates = [...existingHolidayShifts, ...existingLeaveTypeShifts];

            if (allDuplicates.length > 0) {
              const duplicateShifts = allDuplicates.map(es => {
                const shiftName = es.shift?.shiftName || es.Shift?.shiftName || 'Unknown';
                const holidayName = es.leaveTypeHoliday?.name || 'Unknown';
                const leaveTypeName = es.leaveType?.leaveName || 'Unknown';
                const usedBy = holidayName !== 'Unknown' 
                  ? `holiday: ${holidayName}` 
                  : `leave type: ${leaveTypeName}`;
                return `${shiftName} (already used by ${usedBy})`;
              });
              
              throw new Throw()
                .customCode(400)
                .customMessage(`Selected shifts are already used by other holidays or leave types: ${duplicateShifts.join(', ')}`)
                .build();
            }
          }
        }
      }

      const newestHoliday = await LeaveTypeHoliday.create({
        organizationUuid: organizationsUuid,
        name: input.name,
        startDate: input.startDate,
        endDate: input.endDate,
        classification: input.classification,
        description: input.description,
        reminderDays: input.reminderDays,
        notifyEmployees: input.notifyEmployees,
        reprocessLeaveApplications: input.reprocessLeaveApplications
      }, { 
        transaction,
      });

      if (input.applicableFor && input.applicableFor.length > 0) {
        for (const [criteriaIndex, criteria] of input.applicableFor.entries()) {
          if (criteria.field === "Locations") {
            for (const location of criteria.value) {
              await LeaveTypeHolidayApplicableFor.create({
                organizationUuid: organizationsUuid,
                leaveTypeHolidayUuid: newestHoliday.uuid,
                field: criteria.field,
                cityId: location.value,
                departmentUuid: null,
                shiftUuid: null
              }, { transaction });
            }
          } else if (criteria.field === "Shift") {
            for (const shift of criteria.value) {
              await LeaveTypeHolidayApplicableFor.create({
                organizationUuid: organizationsUuid,
                leaveTypeHolidayUuid: newestHoliday.uuid,
                field: criteria.field,
                cityId: null,
                departmentUuid: null,
                shiftUuid: shift.value
              }, { transaction });
            }
          } else if (criteria.field === "Departments") {
            for (const dept of criteria.value) {
              await LeaveTypeHolidayApplicableFor.create({
                organizationUuid: organizationsUuid,
                leaveTypeHolidayUuid: newestHoliday.uuid,
                field: criteria.field,
                cityId: null,
                departmentUuid: dept.value,
                shiftUuid: null
              }, { transaction });
            }
          }
        }
      }

      await transaction.commit();
      return `success create ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async updateLeaveTypeHoliday(input, organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingHoliday = await LeaveTypeHoliday.findByPk(uuid, { transaction });
      if (!existingHoliday) {
        throw new Throw()
          .customCode(404)
          .customMessage("Holiday not found")
          .build();
      }

      const inputStartDate = input.startDate;
      const inputEndDate = input.endDate;
      const currentStartDate = new Date(existingHoliday.startDate).toISOString().split('T')[0];
      const currentEndDate = new Date(existingHoliday.endDate).toISOString().split('T')[0];
      
      const isDateChanging = inputStartDate !== currentStartDate || inputEndDate !== currentEndDate;

      if (isDateChanging) {
        const duplicateHoliday = await LeaveTypeHoliday.findOne({
          where: {
            organizationUuid: organizationsUuid,
            uuid: {
              [LeaveTypeHoliday.sequelize.Sequelize.Op.ne]: uuid
            },
            [LeaveTypeHoliday.sequelize.Sequelize.Op.or]: [
              LeaveTypeHoliday.sequelize.literal(`DATE("startDate") = '${inputStartDate}'`),
              LeaveTypeHoliday.sequelize.literal(`DATE("endDate") = '${inputEndDate}'`)
            ]
          },
          transaction,
        });

        if (duplicateHoliday) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Holiday already exists for date range ${inputStartDate} to ${inputEndDate}: "${duplicateHoliday.name}". Cannot update to duplicate dates.`)
            .build();
        }
      }

      // Validasi shift duplikat untuk applicableFor (exclude current holiday)
      if (input.applicableFor && input.applicableFor.length > 0) {
        const shiftCriteria = input.applicableFor.find(c => c.field === "Shift");
        if (shiftCriteria && shiftCriteria.value?.length > 0) {
          const shiftUuids = shiftCriteria.value.map(s => s.value).filter(Boolean);
          
          if (shiftUuids.length > 0) {
            // Cek apakah shift sudah digunakan oleh leave-type-holiday lain (exclude current holiday)
            const existingHolidayShifts = await LeaveTypeHolidayApplicableFor.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids },
                leaveTypeHolidayUuid: { [Op.ne]: uuid } // Exclude current holiday
              },
              include: [
                {
                  model: Shift,
                  as: 'shift',
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypeHoliday,
                  as: 'leaveTypeHoliday',
                  attributes: ['uuid', 'name']
                }
              ],
              transaction
            });

            // Cek apakah shift sudah digunakan oleh leave-types biasa
            const existingLeaveTypeShifts = await CriteriaBasedEmployees.findAll({
              where: {
                organizationUuid: organizationsUuid,
                field: "Shift",
                shiftUuid: { [Op.in]: shiftUuids }
              },
              include: [
                {
                  model: Shift,
                  attributes: ['uuid', 'shiftName']
                },
                {
                  model: LeaveTypes,
                  as: 'leaveType',
                  attributes: ['uuid', 'leaveName']
                }
              ],
              transaction
            });

            const allDuplicates = [...existingHolidayShifts, ...existingLeaveTypeShifts];

            if (allDuplicates.length > 0) {
              const duplicateShifts = allDuplicates.map(es => {
                const shiftName = es.shift?.shiftName || es.Shift?.shiftName || 'Unknown';
                const holidayName = es.leaveTypeHoliday?.name || 'Unknown';
                const leaveTypeName = es.leaveType?.leaveName || 'Unknown';
                const usedBy = holidayName !== 'Unknown' 
                  ? `holiday: ${holidayName}` 
                  : `leave type: ${leaveTypeName}`;
                return `${shiftName} (already used by ${usedBy})`;
              });
              
              throw new Throw()
                .customCode(400)
                .customMessage(`Selected shifts are already used by other holidays or leave types: ${duplicateShifts.join(', ')}`)
                .build();
            }
          }
        }
      }

      await existingHoliday.update({
        name: input.name,
        startDate: input.startDate,
        endDate: input.endDate,
        classification: input.classification,
        description: input.description,
        reminderDays: input.reminderDays,
        notifyEmployees: input.notifyEmployees,
        reprocessLeaveApplications: input.reprocessLeaveApplications
      }, { 
        transaction,
      });

      await LeaveTypeHolidayApplicableFor.destroy({
        where: { leaveTypeHolidayUuid: uuid },
        transaction,
      });

      if (input.applicableFor && input.applicableFor.length > 0) {
        for (const [criteriaIndex, criteria] of input.applicableFor.entries()) {
          if (criteria.field === "Locations") {
            for (const [locationIndex, location] of criteria.value.entries()) {
              await LeaveTypeHolidayApplicableFor.create({
                organizationUuid: organizationsUuid,
                leaveTypeHolidayUuid: uuid,
                field: criteria.field,
                cityId: location.value,
                departmentUuid: null,
                shiftUuid: null
              }, { 
                transaction,
              });
            }
          } else if (criteria.field === "Shift") {
            for (const [shiftIndex, shift] of criteria.value.entries()) {
              await LeaveTypeHolidayApplicableFor.create({
                organizationUuid: organizationsUuid,
                leaveTypeHolidayUuid: uuid,
                field: criteria.field,
                cityId: null,
                departmentUuid: null,
                shiftUuid: shift.value
              }, { 
                transaction,
              });
            }
          } else if (criteria.field === "Departments") {
            for (const [deptIndex, dept] of criteria.value.entries()) {
              await LeaveTypeHolidayApplicableFor.create({
                organizationUuid: organizationsUuid,
                leaveTypeHolidayUuid: uuid,
                field: criteria.field,
                cityId: null,
                departmentUuid: dept.value,
                shiftUuid: null
              }, { 
                transaction,
              });
            }
          }
        }
      }

      await transaction.commit();
      return `success update ${type}`;
    } catch (error) {
      await transaction.rollback();
      if (error instanceof Throw) {
        throw error;
      }
      
      throw new Throw()
        .customCode(500)
        .customMessage(`Failed to update holiday: ${error.message}`)
        .build();
    }
  }

  static async deleteLeaveTypeHoliday(organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingHoliday = await LeaveTypeHoliday.findByPk(uuid, { transaction });
      if (!existingHoliday) {
        throw new Error("Leave Type Holiday Not Found");
      }

      await LeaveTypeHolidayApplicableFor.destroy({
        where: { leaveTypeHolidayUuid: uuid },
        transaction
      });

      await existingHoliday.destroy({ transaction });

      await transaction.commit();
      return `success delete ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async hendleStatus(organizationsUuid, type, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "leave-types"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Leave Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        const existingLeaveType = await LeaveTypes.findOne({
          where: {
            uuid,
            organizationUuid: organizationsUuid
          },
          transaction
        });
        if (!existingLeaveType) {
          throw new Error("LeaveType not found");
        }

        const newStatus = !existingLeaveType.isActive;
        await existingLeaveType.update(
          { isActive: newStatus },
          { transaction }
        );
        await transaction.commit();
      }
      if(type === "attendance-break"){
        const existingAttendanceBreak = await AttendanceBreak.findOne({
          where: {
            uuid,
            organizationUuid: organizationsUuid
          },
          transaction
        });
        if (!existingAttendanceBreak) {
          throw new Error("Attendance Break not found");
        }

        const newStatus = !existingAttendanceBreak.isActive;
        await existingAttendanceBreak.update(
          { isActive: newStatus },
          { transaction }
        );
        await transaction.commit();
      }
      
      return "Status updated successfully";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createAttendancePolicy(input, organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      const check = await AttendancePolicy.findOne({
        where: { organizationUuid },
        transaction
      });

      if (check) {
        await AttendancePolicy.update(
          { ...input },
          { where: { organizationUuid }, transaction }
        );
        await transaction.commit();
        return `success update ${type}`;
      } else {
        await AttendancePolicy.create(
          {
            ...input,
            organizationUuid,
          },
          { transaction }
        );
        await transaction.commit();
        return `success create ${type}`;
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async updateHoliday(input, organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationLeaveAndAttendance(input)
        .withName(type)
        .withStartDate(type)
        .withEndDate(type)
        .withWorkLocation(type)
        .build();

      const startDate = new Date(input.startDate);
      const endDate = new Date(input.endDate);
      if (endDate < startDate) {
        new Throw()
          .customCode(400)
          .customMessage("End date cannot be before start date")
          .build();
      }

      const existingHoliday = await Holiday.findByPk(uuid, { transaction });
      if (!existingHoliday) {
        new Throw()
          .customCode(404)
          .customMessage("Holiday Not Found")
          .build();
      }

      const [updatedRows] = await Holiday.update({
        organizationUuid: organizationsUuid,
        holidayName: input.holidayName,
        startDate: startDate,
        endDate: endDate,
        description: input.description,
        workLocation: JSON.stringify(input.workLocation)
      }, { 
        where: { uuid: uuid },
        transaction 
      });

      if (updatedRows === 0) {
        new Throw()
          .customCode(404)
          .customMessage("Failed to update holiday")
          .build();
      }

      await transaction.commit();
      return "success update holiday";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async updateShift(input, organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingShift = await Shift.findByPk(uuid, { transaction });
      if (!existingShift) {
        throw new Throw()
          .customCode(404)
          .customMessage("Shift Not Found")
          .build();
      }

      const [updatedRows] = await Shift.update({
        organizationUuid: organizationsUuid,
        shiftName: input.shiftName,
        color: input.color,
        weekendBasedOn: input.weekendBasedOn,
        fromTime: input.fromTime,
        toTime: input.toTime,
      }, {
        where: { uuid },
        transaction
      });

      if (updatedRows === 0) {
        throw new Throw()
          .customCode(400)
          .customMessage("Failed to update shift")
          .build();
      }

      await CoreHoursSlotShift.destroy({
        where: { shiftUuid: uuid },
        transaction
      });
      if (input.coreHoursSlots && input.coreHoursSlots.length > 0) {
        const validCoreHours = input.coreHoursSlots.filter(element => 
          element.from && element.to && 
          element.from.trim() !== '' && element.to.trim() !== ''
        );
        for (const element of validCoreHours) {
          await CoreHoursSlotShift.create({
            organizationUuid: organizationsUuid,
            shiftUuid: uuid,
            from: element.from,
            to: element.to,
          }, { transaction });
        }
      }

      await EligibilityCriteriaShift.destroy({
        where: { shiftUuid: uuid },
        transaction
      });
      if (input.eligibilityCriteria && input.eligibilityCriteria.length > 0) {
        for (const element of input.eligibilityCriteria) {
          if (!element.value || element.value.length === 0) {
            continue;
          }
          if (element.field === "Locations") {
            for (const loc of element.value) {
              await EligibilityCriteriaShift.create({
                organizationUuid: organizationsUuid,
                shiftUuid: uuid,
                field: element.field,
                cityId: loc.value,
                departmentUuid: null,
              }, { transaction });
            }
          } else if (element.field === "Departments") {
            for (const dept of element.value) {
              await EligibilityCriteriaShift.create({
                organizationUuid: organizationsUuid,
                shiftUuid: uuid,
                field: element.field,
                cityId: null,
                departmentUuid: dept.value,
              }, { transaction });
            }
          }
        }
      }

      await WeekendScheduleShift.destroy({
        where: { shiftUuid: uuid },
        transaction
      });
      if (input.weekendSchedule && Object.keys(input.weekendSchedule).length > 0) {
        const weekendScheduleData = createWeekendScheduleData(
          input.weekendSchedule, 
          uuid, 
          organizationsUuid
        );
        if (weekendScheduleData.length > 0) {
          await WeekendScheduleShift.bulkCreate(weekendScheduleData, { transaction });
        }
      }

      await transaction.commit();
      return `success update ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteHoliday(organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingHoliday = await Holiday.findByPk(uuid, { transaction });
      if (!existingHoliday) {
        new Throw()
          .customCode(404)
          .customMessage("Holiday Not Found")
          .build();
      }

      await existingHoliday.destroy({ transaction });
      await transaction.commit();
      return "success delete holiday";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteShift(organizationsUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const existingShift = await Shift.findByPk(uuid, { transaction });
      if (!existingShift) {
        new Throw()
          .customCode(404)
          .customMessage("Shift Not Found")
          .build();
      }
      await CoreHoursSlotShift.destroy({
        where: { shiftUuid: uuid },
        transaction,
      });
      await EligibilityCriteriaShift.destroy({
        where: { shiftUuid: uuid },
        transaction,
      });
      await WeekendScheduleShift.destroy({
        where: { shiftUuid: uuid },
        transaction,
      });
      await existingShift.destroy({ transaction });

      await transaction.commit();
      return `success delete ${type}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getWorkLocation(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const workLocationData = await WorkLocation.findAll({
        where: { organizationUuid },
        include: [{model: City},{model: State}],
        order: [['createdAt', 'DESC']],
        transaction
      });
      await transaction.commit();
      return workLocationData.map(c => ({
        value: c.uuid,
        label: `${c.workLocationName}`,
      }));
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async uploadFile(req, type, organizationsUuid) {
    const transaction = await sequelize.transaction();
    try {
      const { csvData, fileName } = await parseCSVFromRequest(req);
      if (!csvData || csvData.length === 0) {
        throw new Throw()
          .customCode(404)
          .customMessage("CSV Empty")
          .build();
      }
      if (type === "holiday") {
        const holidayDataArray = [];
        for (const row of csvData) {
          const { Name, 'From Date': fromDate, 'To Date': toDate, Description, 'Applicable Worklocations': applicableWorklocations } = row;
          let workLocationList = [];
          if (applicableWorklocations.toLowerCase() === "all") {
            const allWorklocations = await WorkLocation.findAll({
              where: { organizationUuid: organizationsUuid },
              transaction
            });
            allWorklocations.forEach(item => {
              workLocationList.push(item.uuid);
            });
          } else {
            const workLocationArray = applicableWorklocations.split(',');
            for (const locationName of workLocationArray) {
              const trimmedName = locationName.trim();
              const workLocation = await WorkLocation.findOne({
                where: { 
                  organizationUuid: organizationsUuid, 
                  workLocationName: trimmedName 
                },
                transaction
              });
              
              if (workLocation) {
                workLocationList.push(workLocation.uuid);
              } else {
                throw new Throw()
                  .customCode(404)
                  .customMessage(`Work location '${trimmedName}' not found`)
                  .build();
              }
            }
          }
          const parseDate = (dateString) => {
            if (!dateString) return null;
            const [day, month, year] = dateString.split('/');
            return new Date(year, month - 1, day);
          };

          const body = {
            organizationUuid: organizationsUuid,
            holidayName: Name,
            startDate: parseDate(fromDate),
            endDate: parseDate(toDate) || parseDate(fromDate),
            description: Description || null,
            workLocation: workLocationList
          };
          
          holidayDataArray.push(body);
        }
        await Holiday.bulkCreate(holidayDataArray, { transaction });
      }

      await transaction.commit();
      return "File uploaded and processed successfully";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceLeaveAndAttendance