if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { sequelize, Tax, TaxIndividual, TaxCompany } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const ValidationTax = require('../validations/tax');

class ServiceTax {
  static async createCompany(input, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationTax(input)
        .withCompanyAll()
        .build();

      const checking = await Tax.findOne({
        where: { organizationUuid: organizationsUuid },
        transaction
      });

      if (checking?.taxCompaniesUuid) {
        throw new Throw()
          .customCode(400)
          .customMessage("Tax already exist.")
          .build();
      }

      const formatDate = new Date(input.incorporationDate);
      const body = {
        ...input,
        incorporationDate: formatDate
      }
      const companyTax = await TaxCompany.create(body, { transaction });
      await Tax.create(
        {
          organizationUuid: organizationsUuid,
          taxCompaniesUuid: companyTax?.uuid,
        },
        { transaction }
      );

      await transaction.commit();
      return "success create company tax";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createIndividual(input, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationTax(input)
        .withIndividualAll()
        .build()

      const checking = await Tax.findOne({
        where: { organizationUuid: organizationsUuid },
        transaction
      });

      if (checking?.taxIndividualUuid) {
        throw new Throw()
          .customCode(400)
          .customMessage("Tax already exist.")
          .build();
      }

      const formatDate = new Date(input.incorporationDate);
      const body = {
        ...input,
        incorporationDate: formatDate
      }
      const companyTax = await TaxIndividual.create(body, { transaction });
      await Tax.create(
        {
          organizationUuid: organizationsUuid,
          taxIndividualUuid: companyTax?.uuid,
        },
        { transaction }
      );
        
      await transaction.commit();
      return "success create holiday";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceTax