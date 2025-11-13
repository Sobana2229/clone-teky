if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Throw } = require('../../helper/response');
const { sequelize, PaySchedule, SetupPreference, PayScheduleAndPriorPayrun } = require('../database/models')
const ValidationPaySchedule = require('../validations/paySchedule');

class ServicePaySchedule {
  static async get(organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      const whereOptions = { organizationUuid }
      if(type == "prior-payroll") {
        whereOptions.priorPayrunStatus = true
      }
      // Get PaySchedule dengan include SetupPreference
      const payScheduleData = await PaySchedule.findOne({
        where: whereOptions,
        include: [
          {
            model: SetupPreference,
          },
          {
            model: PayScheduleAndPriorPayrun,
          }
        ],
        transaction,
      });

      if (!payScheduleData) {
        throw new Throw()
          .customCode(401)
          .customMessage("Pay Schedule not found.")
          .build();
      }

      await transaction.commit();

      // Format response
      const response = {
        ...payScheduleData.toJSON(),
        attendanceCycle: payScheduleData.SetupPreference?.attendanceCycle || null,
        reportGenerationDay: payScheduleData.SetupPreference?.reportGenerationDay || null,
      };

      return response;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async delete(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      // Check PaySchedule
      const payScheduleData = await PaySchedule.findOne({
        where: { organizationUuid },
        transaction,
      });

      if (!payScheduleData) {
        throw new Throw()
          .customCode(401)
          .customMessage("Pay Schedule not found.")
          .build();
      }

      // ✅ DELETE PAY SCHEDULE AND PRIOR PAYRUN FIRST (FK constraint)
      await PayScheduleAndPriorPayrun.destroy({
        where: { payscheduleUuid: payScheduleData.uuid },
        transaction,
      });

      // Delete SetupPreference (optional, bisa ada atau tidak)
      const setupPreferenceData = await SetupPreference.findOne({
        where: { organizationUuid },
        transaction,
      });

      if (setupPreferenceData) {
        await setupPreferenceData.destroy({ transaction });
      }

      // Delete PaySchedule
      await payScheduleData.destroy({ transaction });

      await transaction.commit();

      return { message: "Success delete Pay Schedule and Setup Preference" };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modifyPaySchedule(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      // Validation
      new ValidationPaySchedule(input)
        .withWorkDays()
        .withSalaryCalculation()
        .withPayOn()
        .withStartMonth()
        .build();

      if (input?.salaryCalculation === "organization" && !input?.orgWorkingDays) {
        throw new Throw()
          .customCode(401)
          .customMessage("Organisation working days cannot be empty.")
          .build();
      }

      if (input?.payOn === "day" && !input?.payDay) {
        throw new Throw()
          .customCode(401)
          .customMessage("Pay on day cannot be empty.")
          .build();
      }

      // Check existing PaySchedule
      const existingPaySchedule = await PaySchedule.findOne({
        where: { organizationUuid },
        transaction,
      });

      let payScheduleUuid;
      let isUpdate = false;

      // Create or Update PaySchedule
      if (existingPaySchedule) {
        isUpdate = true;
        payScheduleUuid = existingPaySchedule.uuid;

        const payScheduleBody = {
          workDays: input.workDays,
          salaryCalculation: input.salaryCalculation,
          orgWorkingDays: input.orgWorkingDays || null,
          payOn: input.payOn,
          payDay: input.payDay || null,
          startMonth: input.startMonth,
          payDate: input.payDate,
          priorPayrunStatus: input.priorPayrunStatus,
          fiscalYear: input.fiscalYear,
        };

        await PaySchedule.update(payScheduleBody, {
          where: { uuid: payScheduleUuid },
          transaction,
        });
      } else {
        const payScheduleBody = {
          organizationUuid,
          workDays: input.workDays,
          salaryCalculation: input.salaryCalculation,
          orgWorkingDays: input.orgWorkingDays || null,
          payOn: input.payOn,
          payDay: input.payDay || null,
          startMonth: input.startMonth,
          payDate: input.payDate,
          priorPayrunStatus: input.priorPayrunStatus,
          fiscalYear: input.fiscalYear,
        };

        const newPaySchedule = await PaySchedule.create(payScheduleBody, { transaction });
        payScheduleUuid = newPaySchedule.uuid;
      }

      // Check existing SetupPreference
      const existingSetupPreference = await SetupPreference.findOne({
        where: { organizationUuid },
        transaction,
      });

      // Create or Update SetupPreference
      if (existingSetupPreference) {
        const setupPreferenceBody = {
          payscheduleUuid: payScheduleUuid,
          attendanceCycle: input.attendanceCycle || null,
          reportGenerationDay: input.reportGenerationDay || null,
        };

        await SetupPreference.update(setupPreferenceBody, {
          where: { organizationUuid },
          transaction,
        });
      } else {
        const setupPreferenceBody = {
          organizationUuid,
          payscheduleUuid: payScheduleUuid,
          attendanceCycle: input.attendanceCycle || null,
          reportGenerationDay: input.reportGenerationDay || null,
        };

        await SetupPreference.create(setupPreferenceBody, { transaction });
      }

      // ✅ PRIOR PAYRUN - DELETE & CREATE
      if (input?.priorPayrun?.applicableTo === "Prior Payrun") {
        // Delete existing
        await PayScheduleAndPriorPayrun.destroy({
          where: { payscheduleUuid: payScheduleUuid },
          transaction,
        });

        // Create new
        if (input?.priorPayrun?.selectValue?.length) {
          for (const element of input?.priorPayrun?.selectValue) {
            await PayScheduleAndPriorPayrun.create(
              {
                organizationUuid,
                payscheduleUuid: payScheduleUuid,
                value: element,
                year: new Date().getFullYear(),
              },
              { transaction }
            );
          }
        }
      }

      await transaction.commit();
      return `Success ${isUpdate ? "update" : "create"} Pay Schedule and Setup Preference`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServicePaySchedule