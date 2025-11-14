require('dotenv').config({path: ['../../.env']})
const dayjs = require('dayjs');
const cron = require('node-cron');
const { LeaveTypes, EffectiveDayLeaveTypesPlan, sequelize } = require('../../src/database/models');
const { Op } = require('sequelize');

cron.schedule('0 0 * * *', async () => { // 00:00
// cron.schedule('*/10 * * * * *', async () => {
    const transaction = await sequelize.transaction();
    try {
        const today = dayjs().format('YYYY-MM-DD');
        console.log('Starting Leave Types Scheduler at:', dayjs().format('YYYY-MM-DD HH:mm:ss'));
        console.log('Looking for effective leave type plans on:', today);

        // Step 1: Get all EffectiveDayLeaveTypesPlan where effectiveDate = today
        const plansToday = await EffectiveDayLeaveTypesPlan.findAll({
            where: {
                effectiveDate: today
            },
            include: [{
                model: LeaveTypes,
                as: 'leaveTypePlan'
            }],
            transaction
        });

        console.log(`Found ${plansToday.length} effective leave type plans for today`);

        if (plansToday.length === 0) {
            console.log('No leave type plans to apply today');
            await transaction.commit();
            return;
        }

        let processedCount = 0;
        const processedPlanIds = [];

        // Step 2: Process each plan
        for (const plan of plansToday) {
            try {
                console.log(`Processing plan ${plan.uuid} for leave type ${plan.leaveTypesUuid}`);

                // Get the original leave type
                const existingLeaveType = await LeaveTypes.findByPk(plan.leaveTypesUuid, {
                    transaction
                });

                if (!existingLeaveType) {
                    console.log(`Leave Type ${plan.leaveTypesUuid} not found`);
                    continue;
                }

                // Step 3: Update LeaveTypes with EffectiveDayLeaveTypesPlan data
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
                processedCount++;
                processedPlanIds.push(plan.uuid);

            } catch (error) {
                console.error(`Error processing plan ${plan.uuid}:`, error.message);
            }
        }

        // Step 4: Destroy processed EffectiveDayLeaveTypesPlan records
        if (processedPlanIds.length > 0) {
            await EffectiveDayLeaveTypesPlan.destroy({
                where: {
                    uuid: {
                        [Op.in]: processedPlanIds
                    }
                },
                transaction
            });

            console.log(`Destroyed ${processedPlanIds.length} processed effective day leave type plans`);
        }

        // Step 5: Commit transaction
        await transaction.commit();
        console.log(`Leave Types Scheduler completed! Processed: ${processedCount}/${plansToday.length}`);
        console.log('Done!', dayjs().format('YYYY-MM-DD HH:mm:ss'));

    } catch (error) {
        await transaction.rollback();
        console.error('Scheduler error:', error);
    }
}, {
    timezone: "Asia/Jakarta"
});
