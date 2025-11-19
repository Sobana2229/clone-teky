require('dotenv').config({path: ['../../.env']})
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const timezone = require('dayjs/plugin/timezone');
dayjs.extend(utc);
dayjs.extend(timezone);
const cron = require('node-cron');
const { LeaveTypes, sequelize } = require('../../src/database/models');
const { Op } = require('sequelize');

cron.schedule('0 0 * * *', async () => { // 00:00
// cron.schedule('*/10 * * * * *', async () => {
    const transaction = await sequelize.transaction();
    try {
        // Use Asia/Jakarta timezone explicitly to get the correct date
        const today = dayjs().tz('Asia/Jakarta').format('YYYY-MM-DD');
        console.log('Starting Scheduler at:', dayjs().tz('Asia/Jakarta').format('YYYY-MM-DD HH:mm:ss'));
        console.log('Looking for Expiry plans on:', today);

        // ========== LEAVE TYPES EXPIRED SCHEDULER ==========
        console.log('\n--- Processing Leave Types Expiry ---');
        const expiredLeaveTypes = await LeaveTypes.findAll({
            where: {
                hasExpiryDate: true,
                expiryDate: { [Op.lte]: today },
                isActive: true
            },
            transaction
        });

        console.log(`Found ${expiredLeaveTypes.length} expired leave types`);

        if (expiredLeaveTypes.length > 0) {
            let expiredProcessedCount = 0;

            for (const leaveType of expiredLeaveTypes) {
                try {
                    console.log(`Processing expired leave type ${leaveType.uuid}`);

                    await leaveType.update({
                        isActive: false,
                        expiryDate: null,
                        hasExpiryDate: false
                    }, { transaction });

                    console.log(`Disabled expired leave type ${leaveType.uuid}`);
                    expiredProcessedCount++;

                } catch (error) {
                    console.error(`Error processing expired leave type ${leaveType.uuid}:`, error.message);
                }
            }

            console.log(`Leave Types Expiry Scheduler completed! Processed: ${expiredProcessedCount}/${expiredLeaveTypes.length}`);
        } else {
            console.log('No expired leave types to process');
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
