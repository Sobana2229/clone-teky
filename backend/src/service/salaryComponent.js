if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Throw, List } = require('../../helper/response');
const { sequelize, SalaryComponentEarning } = require('../database/models');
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

  static async create(input, organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationSalaryComponent(input)
        .withEarningName()
        .withNameInPayslip()
        .withCalculationType()
        .build()
        
      if(type === "earning"){
        await SalaryComponentEarning.create(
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
}

module.exports = ServiceSalaryComponent