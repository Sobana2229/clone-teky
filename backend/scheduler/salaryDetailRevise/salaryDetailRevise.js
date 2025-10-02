require('dotenv').config({path: ['../../.env']})
const dayjs = require('dayjs');
const cron = require('node-cron');
const { SalaryDetail, SalaryDetailRevise, SalaryDetailComponent, sequelize } = require('../../src/database/models');
const { Op } = require('sequelize');

cron.schedule('0 0 * * *', async () => { // 00:00
// cron.schedule('*/10 * * * * *', async () => { // 10 sec, development
    console.log('Starting Salary Revision Scheduler at:', dayjs().format('YYYY-MM-DD HH:mm:ss'));
    
    const transaction = await sequelize.transaction();
    
    try {
        const today = dayjs().endOf('month');
        console.log('End of current month:', today.format('YYYY-MM-DD HH:mm:ss'));
        console.log('Looking for revisions before:', today.toDate());
        
        // Debug: Get ALL revisions first
        const allRevisions = await SalaryDetailRevise.findAll({
            attributes: ['uuid', 'employeeUuid', 'revisedSalaryEffectiveFrom'],
            transaction
        });
        
        console.log(`Total revisions in database: ${allRevisions.length}`);
        allRevisions.forEach(r => {
            console.log(`- Revision ${r.uuid}: revisedSalaryEffectiveFrom=${r.revisedSalaryEffectiveFrom}, employee=${r.employeeUuid}`);
        });
        
        const revisionsToProcess = await SalaryDetailRevise.findAll({
            where: {
                revisedSalaryEffectiveFrom: {
                    [Op.lte]: today.toDate()
                }
            },
            include: [
                {
                    model: SalaryDetailComponent,
                    where: {
                        salaryDetailReviseUuid: {
                            [Op.ne]: null
                        }
                    },
                    required: false
                }
            ],
            transaction
        });

        console.log(`Found ${revisionsToProcess.length} salary revisions to process`);

        if (revisionsToProcess.length === 0) {
            console.log('No salary revisions to process today');
            await transaction.commit();
            return;
        }

        let processedCount = 0;
        let errorCount = 0;

        for (const revision of revisionsToProcess) {
            try {
                console.log(`Processing revision ${revision.uuid} for employee ${revision.employeeUuid}`);

                const {
                    uuid,
                    revisedSalaryEffectiveFrom,
                    revisePercetage,
                    revisionType,
                    createdAt,
                    updatedAt,
                    SalaryDetailComponents,
                    ...salaryDetailData
                } = revision.toJSON();

                // ✅ ADD VALIDATION: Calculate annualCTC based on revision type
                if (revision.revisionType === 'percentage' && revision.revisePercetage) {
                    // Get existing salary for percentage calculation
                    const existingSalaryForCalc = await SalaryDetail.findOne({
                        where: {
                            employeeUuid: revision.employeeUuid,
                            organizationUuid: revision.organizationUuid
                        },
                        transaction
                    });

                    if (existingSalaryForCalc) {
                        const currentCTC = parseFloat(existingSalaryForCalc.annualCTC) || 0;
                        const percentageIncrease = parseFloat(revision.revisePercetage) || 0;
                        
                        // Formula: new salary = current salary + (current salary × percentage / 100)
                        const calculatedCTC = currentCTC + (currentCTC * percentageIncrease / 100);
                        
                        console.log(`Calculating percentage increase: ${currentCTC} + (${currentCTC} × ${percentageIncrease}% / 100) = ${calculatedCTC}`);
                        
                        // Update the salaryDetailData with calculated CTC
                        salaryDetailData.annualCTC = calculatedCTC;
                        
                        // Recalculate other salary components based on new CTC if needed
                        const basicPercentage = parseFloat(salaryDetailData.basicPercentage) || 50;
                        salaryDetailData.basicMonthly = calculatedCTC / 12 * basicPercentage / 100;
                        salaryDetailData.basicAnnual = calculatedCTC * basicPercentage / 100;
                        salaryDetailData.totalMonthly = calculatedCTC / 12;
                        salaryDetailData.totalAnnual = calculatedCTC;
                        
                        console.log(`Recalculated components: basicMonthly=${salaryDetailData.basicMonthly}, totalMonthly=${salaryDetailData.totalMonthly}`);
                    } else {
                        console.log(`No existing salary found for percentage calculation for employee ${revision.employeeUuid}`);
                    }
                } else if (revision.revisionType === 'amount') {
                    // For amount type, use the annualCTC directly from revision (already in salaryDetailData)
                    console.log(`Using direct amount revision: ${salaryDetailData.annualCTC}`);
                } else {
                    console.log(`Unknown revision type: ${revision.revisionType}`);
                }

                const [updatedRows] = await SalaryDetail.update(salaryDetailData, {
                    where: {
                        employeeUuid: revision.employeeUuid,
                        organizationUuid: revision.organizationUuid
                    },
                    transaction
                });

                if (updatedRows === 0) {
                    console.log(`No SalaryDetail found for employee ${revision.employeeUuid}, creating new one`);
                    await SalaryDetail.create(salaryDetailData, { transaction });
                }

                if (revision.SalaryDetailComponents && revision.SalaryDetailComponents.length > 0) {
                    const existingSalaryDetail = await SalaryDetail.findOne({
                        where: {
                            employeeUuid: revision.employeeUuid,
                            organizationUuid: revision.organizationUuid
                        },
                        transaction
                    });

                    if (existingSalaryDetail) {
                        await SalaryDetailComponent.destroy({
                            where: {
                                salaryDetailUuid: existingSalaryDetail.uuid,
                                [Op.or]: [
                                    { salaryDetailReviseUuid: { [Op.is]: null } },
                                    { salaryDetailReviseUuid: { [Op.eq]: null } }
                                ]
                            },
                            transaction
                        });

                        await SalaryDetailComponent.update(
                            { salaryDetailReviseUuid: null },
                            {
                                where: {
                                    salaryDetailReviseUuid: revision.uuid
                                },
                                transaction
                            }
                        );
                    }
                }

                console.log(`Successfully processed revision for employee ${revision.employeeUuid}`);
                processedCount++;

            } catch (error) {
                console.error(`Error processing revision ${revision.uuid}:`, error.message);
                errorCount++;
            }
        }

        const processedRevisionIds = revisionsToProcess
            .filter((_, index) => index < processedCount)
            .map(r => r.uuid);

        if (processedRevisionIds.length > 0) {
            await SalaryDetailComponent.destroy({
                where: {
                    salaryDetailReviseUuid: {
                        [Op.in]: processedRevisionIds
                    }
                },
                transaction
            });

            await SalaryDetailRevise.destroy({
                where: {
                    uuid: {
                        [Op.in]: processedRevisionIds
                    }
                },
                transaction
            });
        }

        await transaction.commit();

        console.log(`Salary Revision Scheduler completed successfully!`);
        console.log(`Summary: ${processedCount} processed, ${errorCount} errors`);
        console.log(`Cleanup: Deleted ${processedRevisionIds.length} processed revisions`);
        console.log('Done!', dayjs().format('YYYY-MM-DD HH:mm:ss'));

    } catch (error) {
        await transaction.rollback();
        console.error('Scheduler error:', error);
    }
}, {
    timezone: "Asia/Jakarta"
});

console.log('Salary Revision Scheduler started - runs every 10 seconds for development');