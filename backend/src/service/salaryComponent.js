if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Throw, List } = require('../../helper/response');
const { sequelize, SalaryComponentEarning, ReimbursementType } = require('../database/models');
const ValidationSalaryComponent = require('../validations/salaryComponent');

class ServiceSalaryComponent {
  static async list(pagination, filter, organizationsUuid) {
    try {
      const { page, limit, offset } = pagination
      const options = {
        where: {
          organizationUuid: organizationsUuid,
        },
        order: [['createdAt', 'DESC']],
      }

      const totalData = await SalaryComponentEarning.count({
        where: options.where
      })
      const totalPage = Math.ceil(limit ? totalData / limit : 1)
      const data = await SalaryComponentEarning.findAll({
        ...options,
        offset,
        limit
      })

      return new List(data)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build()
    } catch (error) {
      throw error
    }
  }

  static async get(organizationsUuid, type, uuid) {
    try {
      let data;
      if(type === "earning"){
        data = await SalaryComponentEarning.findOne({
          where: {
            organizationUuid: organizationsUuid,
            uuid
          }
        })
      }
      return data;
    } catch (error) {
      throw error
    }
  }

  static async modify(input, organizationUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationSalaryComponent(input)
        .withEarningName()
        .withNameInPayslip()
        .withCalculationType()
        .build()
        
      if(type === "earning"){
        if(uuid){
          await SalaryComponentEarning.update(
            {
              ...input,
              organizationUuid
            },
            { where: { uuid }, transaction }
          )
        }else{
          await SalaryComponentEarning.create(
            {
              ...input,
              organizationUuid
            },
            { transaction }
          )
        }
      }
      await transaction.commit();
      return `success create ${type?.toUpperCase()} Salary Component`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async createOptions(input, organizationUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "reimbursementType"){
        await ReimbursementType.create(
          {
            ...input,
            organizationUuid
          },
          { transaction }
        )
      }
      await transaction.commit();
      return `success create ${type?.toUpperCase()} Salary Component`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async getOptions(organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "reimbursementType"){
        const reimbursementTypeData = await ReimbursementType.findAll({
          where: { organizationUuid },
          order: [['createdAt', 'DESC']],
          transaction
        });
        await transaction.commit();
        return reimbursementTypeData.map(c => ({
          value: c.uuid,
          label: c.name,
        }));
      }
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async delete(organizationUuid, type, uuid) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "earning"){
        await SalaryComponentEarning.destroy({
          where: { uuid, organizationUuid },
          transaction
        })
      }
      await transaction.commit();
      return `success create ${type?.toUpperCase()} Salary Component`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }
}

module.exports = ServiceSalaryComponent