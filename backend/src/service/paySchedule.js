if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Throw } = require('../../helper/response');
const { sequelize, PaySchedule } = require('../database/models')
const ValidationPaySchedule = require('../validations/paySchedule');

class ServicePaySchedule {
  static async get(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const payScheduleData = await PaySchedule.findOne({
        where: { organizationUuid },
        transaction,
      })
      if(!payScheduleData){
        throw new Throw()
          .customCode(401)
          .customMessage("Pay Schedule not found.")
          .build();
      }
      await transaction.commit();
      return payScheduleData;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async delete(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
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

      await payScheduleData.destroy({ transaction });
      await transaction.commit();

      return { message: "Success delete" };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modifyPaySchedule(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationPaySchedule(input)
        .withWorkDays()
        .withSalaryCalculation()
        .withPayOn()
        .withStartMonth()
        .build()
  
      if(input?.salaryCalculation == "organization" && !input?.orgWorkingDays){
        throw new Throw()
          .customCode(401)
          .customMessage("Organisation working days cannot be empty.")
          .build();
      }
      if(input?.payOn == "day" && !input?.payDay){
        throw new Throw()
          .customCode(401)
          .customMessage("Pay on day cannot be empty.")
          .build();
      }
      
      const checking = await PaySchedule.findOne({
        where: { organizationUuid },
        transaction,
      })
      if(checking){
        const body = {
          ...input,
          organizationUuid
        }
        await PaySchedule.update(body, { where: { organizationUuid }, transaction });
      }else{
        const body = {
          ...input,
          organizationUuid
        }
        await PaySchedule.create(body, { transaction });
      }
      await transaction.commit();
      return `success ${checking ? "update" : "create"} Organizations`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }
}

module.exports = ServicePaySchedule