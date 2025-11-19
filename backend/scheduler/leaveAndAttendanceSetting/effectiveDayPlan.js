require('dotenv').config({path: ['../../.env']})
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
dayjs.extend(utc);
dayjs.extend(timezone);
const cron = require('node-cron');
const { LeaveTypes, EffectiveDayLeaveTypesPlan, Attendance, EffectiveDayAttendancePlan, AttendanceBreak, EffectiveDayBreakPlan, sequelize } = require('../../src/database/models');
const { Op } = require('sequelize');

cron.schedule('0 0 * * *', async () => { // 00:00
// cron.schedule('*/10 * * * * *', async () => {
    const transaction = await sequelize.transaction();
    try {
        // Use Asia/Jakarta timezone explicitly to get the correct date
        const today = dayjs().tz('Asia/Jakarta').format('YYYY-MM-DD');
        console.log('Starting Scheduler at:', dayjs().tz('Asia/Jakarta').format('YYYY-MM-DD HH:mm:ss'));
        console.log('Looking for effective plans on:', today);

        // ========== LEAVE TYPES SCHEDULER ==========
        console.log('\n--- Processing Leave Types ---');
        const leaveTypePlansToday = await EffectiveDayLeaveTypesPlan.findAll({
            where: { effectiveDate: today },
            include: [{ model: LeaveTypes, as: 'leaveTypePlan' }],
            transaction
        });

        console.log(`Found ${leaveTypePlansToday.length} effective leave type plans for today`);

        if (leaveTypePlansToday.length > 0) {
            let leaveTypesProcessedCount = 0;
            const leaveTypesProcessedPlanIds = [];

            for (const plan of leaveTypePlansToday) {
                try {
                    console.log(`Processing plan ${plan.uuid} for leave type ${plan.leaveTypesUuid}`);

                    const existingLeaveType = await LeaveTypes.findByPk(plan.leaveTypesUuid, { transaction });

                    if (!existingLeaveType) {
                        console.log(`Leave Type ${plan.leaveTypesUuid} not found`);
                        continue;
                    }

                    await existingLeaveType.update({
                        leaveName: plan.leaveName || existingLeaveType.leaveName,
                        code: plan.code || existingLeaveType.code,
                        selectType: plan.selectType || existingLeaveType.selectType,
                        description: plan.description || existingLeaveType.description,
                        leaveAllocation: plan.leaveAllocation || existingLeaveType.leaveAllocation,
                        leaveDays: plan.leaveDays || existingLeaveType.leaveDays,
                        proRateBalance: plan.proRateBalance !== undefined ? plan.proRateBalance : existingLeaveType.proRateBalance,
                        resetLeaveBalance: plan.resetLeaveBalance !== undefined ? plan.resetLeaveBalance : existingLeaveType.resetLeaveBalance,
                        resetFrequency: plan.resetFrequency || existingLeaveType.resetFrequency,
                        carryForwardUnused: plan.carryForwardUnused !== undefined ? plan.carryForwardUnused : existingLeaveType.carryForwardUnused,
                        maxCarryForwardDays: plan.maxCarryForwardDays || existingLeaveType.maxCarryForwardDays,
                        encashRemaining: plan.encashRemaining !== undefined ? plan.encashRemaining : existingLeaveType.encashRemaining,
                        maxEncashmentDays: plan.maxEncashmentDays || existingLeaveType.maxEncashmentDays,
                        allowNegativeBalance: plan.allowNegativeBalance !== undefined ? plan.allowNegativeBalance : existingLeaveType.allowNegativeBalance,
                        negativeBalanceType: plan.negativeBalanceType || existingLeaveType.negativeBalanceType,
                        allowPastDates: plan.allowPastDates !== undefined ? plan.allowPastDates : existingLeaveType.allowPastDates,
                        pastDateLimit: plan.pastDateLimit || existingLeaveType.pastDateLimit,
                        pastDaysLimit: plan.pastDaysLimit || existingLeaveType.pastDaysLimit,
                        allowFutureDates: plan.allowFutureDates !== undefined ? plan.allowFutureDates : existingLeaveType.allowFutureDates,
                        futureDateLimit: plan.futureDateLimit || existingLeaveType.futureDateLimit,
                        futureDaysLimit: plan.futureDaysLimit || existingLeaveType.futureDaysLimit,
                        applicableTo: plan.applicableTo || existingLeaveType.applicableTo,
                        postponeLeaveCredits: plan.postponeLeaveCredits !== undefined ? plan.postponeLeaveCredits : existingLeaveType.postponeLeaveCredits,
                        postponeDays: plan.postponeDays || existingLeaveType.postponeDays,
                        postponePeriod: plan.postponePeriod || existingLeaveType.postponePeriod,
                        hasExpiryDate: plan.hasExpiryDate !== undefined ? plan.hasExpiryDate : existingLeaveType.hasExpiryDate,
                        expiryDate: plan.expiryDate || existingLeaveType.expiryDate,
                        isActive: plan.isActive !== undefined ? plan.isActive : existingLeaveType.isActive
                    }, { transaction });

                    console.log(`Updated leave type ${plan.leaveTypesUuid}`);
                    leaveTypesProcessedCount++;
                    leaveTypesProcessedPlanIds.push(plan.uuid);

                } catch (error) {
                    console.error(`Error processing plan ${plan.uuid}:`, error.message);
                }
            }

            if (leaveTypesProcessedPlanIds.length > 0) {
                await EffectiveDayLeaveTypesPlan.destroy({
                    where: { uuid: { [Op.in]: leaveTypesProcessedPlanIds } },
                    transaction
                });
                console.log(`Destroyed ${leaveTypesProcessedPlanIds.length} processed effective day leave type plans`);
            }

            console.log(`Leave Types Scheduler completed! Processed: ${leaveTypesProcessedCount}/${leaveTypePlansToday.length}`);
        } else {
            console.log('No leave type plans to apply today');
        }

        // ========== ATTENDANCE SCHEDULER ==========
        console.log('\n--- Processing Attendance ---');
        const attendancePlansToday = await EffectiveDayAttendancePlan.findAll({
            where: { effectiveDate: today },
            include: [{ model: Attendance, as: 'attendanceSetting' }],
            transaction
        });

        console.log(`Found ${attendancePlansToday.length} effective attendance plans for today`);

        if (attendancePlansToday.length > 0) {
            let attendanceProcessedCount = 0;
            const attendanceProcessedPlanIds = [];

            for (const plan of attendancePlansToday) {
                try {
                    console.log(`Processing attendance plan ${plan.uuid} for attendance ${plan.attendanceUuid}`);

                    const existingAttendance = await Attendance.findByPk(plan.attendanceUuid, { transaction });

                    if (!existingAttendance) {
                        console.log(`Attendance ${plan.attendanceUuid} not found`);
                        continue;
                    }

                    await existingAttendance.update({
                        settingsName: plan.settingsName || existingAttendance.settingsName,
                        applicableTo: plan.applicableTo || existingAttendance.applicableTo,
                        workingHoursCalculation: plan.workingHoursCalculation || existingAttendance.workingHoursCalculation,
                        expectedHoursMode: plan.expectedHoursMode || existingAttendance.expectedHoursMode,
                        hoursSettingMode: plan.hoursSettingMode || existingAttendance.hoursSettingMode,
                        fullDayHours: plan.fullDayHours || existingAttendance.fullDayHours,
                        halfDayHours: plan.halfDayHours || existingAttendance.halfDayHours,
                        expectedHoursPerDay: plan.expectedHoursPerDay || existingAttendance.expectedHoursPerDay,
                        allowOvertimeAndDeviation: plan.allowOvertimeAndDeviation !== undefined ? plan.allowOvertimeAndDeviation : existingAttendance.allowOvertimeAndDeviation,
                        imposeMaximumHoursPerDay: plan.imposeMaximumHoursPerDay !== undefined ? plan.imposeMaximumHoursPerDay : existingAttendance.imposeMaximumHoursPerDay,
                        maxHoursPerDay: plan.maxHoursPerDay || existingAttendance.maxHoursPerDay,
                        roundOff: plan.roundOff !== undefined ? plan.roundOff : existingAttendance.roundOff,
                        roundOffFirstCheckIn: plan.roundOffFirstCheckIn ?? existingAttendance.roundOffFirstCheckIn,
                        roundOffLastCheckOut: plan.roundOffLastCheckOut ?? existingAttendance.roundOffLastCheckOut,
                        roundOffWorkedHours: plan.roundOffWorkedHours ?? existingAttendance.roundOffWorkedHours,
                        gracePeriodPolicy: plan.gracePeriodPolicy !== undefined ? plan.gracePeriodPolicy : existingAttendance.gracePeriodPolicy,
                        regularizationPolicy: plan.regularizationPolicy || existingAttendance.regularizationPolicy,
                        regularizationDaysLimit: plan.regularizationDaysLimit ?? existingAttendance.regularizationDaysLimit,
                        restrictRegularizationDays: plan.restrictRegularizationDays ?? existingAttendance.restrictRegularizationDays,
                        maxRegularizationDaysPerMonth: plan.maxRegularizationDaysPerMonth ?? existingAttendance.maxRegularizationDaysPerMonth
                    }, { transaction });

                    console.log(`Updated attendance ${plan.attendanceUuid}`);
                    attendanceProcessedCount++;
                    attendanceProcessedPlanIds.push(plan.uuid);

                } catch (error) {
                    console.error(`Error processing attendance plan ${plan.uuid}:`, error.message);
                }
            }

            if (attendanceProcessedPlanIds.length > 0) {
                await EffectiveDayAttendancePlan.destroy({
                    where: { uuid: { [Op.in]: attendanceProcessedPlanIds } },
                    transaction
                });
                console.log(`Destroyed ${attendanceProcessedPlanIds.length} processed effective day attendance plans`);
            }

            console.log(`Attendance Scheduler completed! Processed: ${attendanceProcessedCount}/${attendancePlansToday.length}`);
        } else {
            console.log('No attendance plans to apply today');
        }

        // ========== ATTENDANCE BREAK SCHEDULER ==========
        console.log('\n--- Processing Attendance Break ---');
        const breakPlansToday = await EffectiveDayBreakPlan.findAll({
            where: { effectiveDate: today },
            include: [{ model: AttendanceBreak, as: 'attendanceBreak' }],
            transaction
        });

        console.log(`Found ${breakPlansToday.length} effective attendance break plans for today`);

        if (breakPlansToday.length > 0) {
            let breakProcessedCount = 0;
            const breakProcessedPlanIds = [];

            for (const plan of breakPlansToday) {
                try {
                    console.log(`Processing break plan ${plan.uuid} for attendance break ${plan.attendanceBreakUuid}`);

                    const existingBreak = await AttendanceBreak.findByPk(plan.attendanceBreakUuid, { transaction });

                    if (!existingBreak) {
                        console.log(`Attendance Break ${plan.attendanceBreakUuid} not found`);
                        continue;
                    }

                    await existingBreak.update({
                        name: plan.name || existingBreak.name,
                        color: plan.color || existingBreak.color,
                        icon: plan.icon || existingBreak.icon,
                        type: plan.type || existingBreak.type,
                        fromTime: plan.fromTime || existingBreak.fromTime,
                        toTime: plan.toTime || existingBreak.toTime,
                        isActive: plan.isActive !== undefined ? plan.isActive : existingBreak.isActive
                    }, { transaction });

                    console.log(`Updated attendance break ${plan.attendanceBreakUuid}`);
                    breakProcessedCount++;
                    breakProcessedPlanIds.push(plan.uuid);

                } catch (error) {
                    console.error(`Error processing break plan ${plan.uuid}:`, error.message);
                }
            }

            if (breakProcessedPlanIds.length > 0) {
                await EffectiveDayBreakPlan.destroy({
                    where: { uuid: { [Op.in]: breakProcessedPlanIds } },
                    transaction
                });
                console.log(`Destroyed ${breakProcessedPlanIds.length} processed effective day break plans`);
            }

            console.log(`Attendance Break Scheduler completed! Processed: ${breakProcessedCount}/${breakPlansToday.length}`);
        } else {
            console.log('No attendance break plans to apply today');
        }

        // ========== COMMIT TRANSACTION ==========
        await transaction.commit();
        console.log('\nAll schedulers done!', dayjs().tz('Asia/Jakarta').format('YYYY-MM-DD HH:mm:ss'));

    } catch (error) {
        await transaction.rollback();
        console.error('Scheduler error:', error);
    }
}, {
    timezone: "Asia/Jakarta"
});
