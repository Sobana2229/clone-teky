require('dotenv').config({path: ['../../.env']})
const dayjs = require('dayjs');
const cron = require('node-cron');
const { AttendanceBreak, EffectiveDayBreakPlan, sequelize } = require('../../src/database/models');
const { Op } = require('sequelize');

// cron.schedule('0 0 * * *', async () => { // 00:00
cron.schedule('*/10 * * * * *', async () => {
    const transaction = await sequelize.transaction();
    try {
        const today = dayjs().format('YYYY-MM-DD');
        console.log('Starting Attendance Break Scheduler at:', dayjs().format('YYYY-MM-DD HH:mm:ss'));
        console.log('Looking for effective break plans on:', today);

        // Get all EffectiveDayBreakPlan where effectiveDate = today
        const plansToday = await EffectiveDayBreakPlan.findAll({
            where: {
                effectiveDate: today
            },
            include: [{
                model: AttendanceBreak,
                as: 'attendanceBreak'
            }],
            transaction
        });

        console.log(`Found ${plansToday.length} effective break plans for today`);

        if (plansToday.length === 0) {
            console.log('No break plans to apply today');
            await transaction.commit();
            return;
        }

        let processedCount = 0;
        const processedPlanIds = [];

        for (const plan of plansToday) {
            try {
                console.log(`Processing plan ${plan.uuid} for attendance break ${plan.attendanceBreakUuid}`);

                // Get the original attendance break
                const existingBreak = await AttendanceBreak.findByPk(plan.attendanceBreakUuid, {
                    transaction
                });

                if (!existingBreak) {
                    console.log(`Attendance break ${plan.attendanceBreakUuid} not found`);
                    continue;
                }

                // Update AttendanceBreak with EffectiveDayBreakPlan data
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
                processedCount++;
                processedPlanIds.push(plan.uuid);

            } catch (error) {
                console.error(`Error processing plan ${plan.uuid}:`, error.message);
            }
        }

        // ✅ Destroy processed EffectiveDayBreakPlan records
        if (processedPlanIds.length > 0) {
            await EffectiveDayBreakPlan.destroy({
                where: {
                    uuid: {
                        [Op.in]: processedPlanIds
                    }
                },
                transaction
            });

            console.log(`Destroyed ${processedPlanIds.length} processed effective day break plans`);
        }

        await transaction.commit();
        console.log(`Attendance Break Scheduler completed! Processed: ${processedCount}/${plansToday.length}`);
        console.log('Done!', dayjs().format('YYYY-MM-DD HH:mm:ss'));

    } catch (error) {
        await transaction.rollback();
        console.error('Scheduler error:', error);
    }
}, {
    timezone: "Asia/Jakarta"
});
