if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { sequelize, Tax, TaxIndividual, TaxCompany, Employee } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const ValidationTax = require('../validations/tax');

class ServiceTax {
  static async get(organizationsUuid, type) {
    if (type !== 'company' && type !== 'individual' && type !== "tax") {
      throw new Throw().customCode(400).customMessage('Invalid type').build();
    }

    const tax = await Tax.findOne({ 
      where: { 
        organizationUuid: organizationsUuid 
      },
      include: [
        {
          model: TaxIndividual,
        },
        {
          model: TaxCompany,
          include: [
            {
              model: Employee,
              attributes: ['uuid', 'firstName', 'middleName', 'lastName'],
            },
          ]
        }
      ]
    });
    if (!tax) {
      throw new Throw().customCode(404).customMessage('Tax not found for this organization').build();
    }
    if(type === "tax"){
      const result = {
        organisationType: tax?.taxCompaniesUuid ? "Company" : "Individual",
        rocNumber: tax?.taxCompaniesUuid ? tax?.TaxCompany?.rocNumber : tax?.TaxIndividual?.rocNumber,
        tapAccountNumber: tax?.taxCompaniesUuid ? tax?.TaxCompany?.tapAccountNo : tax?.TaxIndividual?.tapAccountNo,
        scpAccountNumber: tax?.taxCompaniesUuid ? tax?.TaxCompany?.scpAccountNo : tax?.TaxIndividual?.scpAccountNo,
        taxPaymentFrequency: tax?.taxCompaniesUuid ? tax?.TaxCompany?.taxPaymentFrequency : tax?.TaxIndividual?.taxPaymentFrequency,
        deductorType: tax?.taxCompaniesUuid ? tax?.TaxCompany?.scpAccountNo : tax?.TaxIndividual?.scpAccountNo,
        deductorName: tax?.taxCompaniesUuid ? `${tax?.TaxCompany?.Employee?.firstName} ${tax?.TaxCompany?.Employee?.middleName} ${tax?.TaxCompany?.Employee?.lastName}` : tax?.TaxIndividual?.deductorName,
        deductorIdNumber: tax?.taxCompaniesUuid ? tax?.TaxCompany?.deductorIdNumber : tax?.TaxIndividual?.deductorIdNumber
      }
      return result;
    }

    const isCompany = type === 'company';
    const childUuid = isCompany ? tax.taxCompaniesUuid : tax.taxIndividualUuid;
    // if (!childUuid) {
    //   throw new Throw().customCode(404).customMessage(`${isCompany ? 'Company' : 'Individual'} tax not found`).build();
    // }

    const Model = isCompany ? TaxCompany : TaxIndividual;
    const data = await Model.findOne({ where: { uuid: childUuid } });
    // if (!data) {
    //   throw new Throw().customCode(404).customMessage(`${isCompany ? 'Company' : 'Individual'} tax not found`).build();
    // }

    return data;
  }

  static async taxCompany(input, organizationsUuid, uuid = null) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationTax(input).withCompanyAll().build();

      if (uuid) {
        const parent = await Tax.findOne({
          where: { organizationUuid: organizationsUuid, taxCompaniesUuid: uuid },
          transaction
        });
        if (!parent) {
          throw new Throw()
            .customCode(404)
            .customMessage('Company tax not found for this organization.')
            .build();
        }
        if (parent.taxIndividualUuid) {
          await Tax.update(
            { taxIndividualUuid: null },
            { 
              where: { organizationUuid: organizationsUuid }, 
              transaction 
            }
          );
          await TaxIndividual.destroy({ 
            where: { uuid: parent.taxIndividualUuid }, 
            transaction 
          });
        }

        if(input?.deductorTypeSection == "Employee"){
          const dataEmployee = await Employee.findByPk(input?.deductorUuid, {transaction});
          const body = { 
            ...input,
            deductorUuid: dataEmployee?.uuid,
            deductorName: "",
            deductorType: "",
            deductorDesignation: "",
          };
          if (body.incorporationDate) {
            const dt = new Date(body.incorporationDate);
            if (isNaN(dt)) {
              throw new Throw().customCode(400).customMessage('Invalid incorporationDate').build();
            }
            body.incorporationDate = dt;
          }
  
          await TaxCompany.update(body, { where: { uuid }, transaction });
        }else{
          const body = { 
            ...input,
            deductorUuid: null,
          };
          if (body.incorporationDate) {
            const dt = new Date(body.incorporationDate);
            if (isNaN(dt)) {
              throw new Throw().customCode(400).customMessage('Invalid incorporationDate').build();
            }
            body.incorporationDate = dt;
          }

          await TaxCompany.update(body, { where: { uuid }, transaction });
        }
        await transaction.commit();
        return 'success update company tax';
      } else {
        const checking = await Tax.findOne({
          where: { organizationUuid: organizationsUuid },
          transaction
        });
        if (!checking) {
          throw new Throw()
            .customCode(404)
            .customMessage('Company tax not found for this organization.')
            .build();
        }
        if (checking.taxIndividualUuid) {
          await Tax.update(
            { taxIndividualUuid: null },
            { 
              where: { organizationUuid: organizationsUuid }, 
              transaction 
            }
          );
          await TaxIndividual.destroy({ 
            where: { uuid: checking.taxIndividualUuid }, 
            transaction 
          });
        }

        let companyPayload = { 
          ...input,
          deductorUuid: null,
        };

        if (input?.deductorTypeSection == "Employee") {
          const dataEmployee = await Employee.findByPk(input?.deductorUuid, { transaction });
          companyPayload = { 
            ...input,
            deductorUuid: dataEmployee?.uuid,
            deductorName: "",
            deductorType: "",
            deductorDesignation: "",
          };
        }

        if (companyPayload.incorporationDate) {
          const dt = new Date(companyPayload.incorporationDate);
          if (isNaN(dt)) {
            throw new Throw()
              .customCode(400)
              .customMessage('Invalid incorporationDate')
              .build();
          }
          companyPayload.incorporationDate = dt;
        }

        const companyTax = await TaxCompany.create(companyPayload, { transaction });

        if (!checking) {
          await Tax.create(
            {
              organizationUuid: organizationsUuid,
              taxCompaniesUuid: companyTax.uuid
            },
            { transaction }
          );
        } else {
          if (checking.taxCompaniesUuid) {
            throw new Throw()
              .customCode(400)
              .customMessage("Company tax already exists for this organization.")
              .build();
          }

          await Tax.update(
            { taxCompaniesUuid: companyTax.uuid },
            { where: { organizationUuid: organizationsUuid }, transaction }
          );
        }

        await transaction.commit();
        return 'success create company tax';
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async taxIndividual(input, organizationsUuid, uuid = null) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationTax(input).withIndividualAll().build();

      if (uuid) {
        const parent = await Tax.findOne({
          where: { organizationUuid: organizationsUuid, taxIndividualUuid: uuid },
          transaction
        });
        if (!parent) {
          throw new Throw()
            .customCode(404)
            .customMessage('Individual tax not found for this organization.')
            .build();
        }
        if (parent.taxCompaniesUuid) {
          await Tax.update(
            { taxCompaniesUuid: null },
            { 
              where: { organizationUuid: organizationsUuid }, 
              transaction 
            }
          );
          await TaxCompany.destroy({ 
            where: { uuid: parent.taxCompaniesUuid }, 
            transaction 
          });
        }

        if(input?.deductorTypeSection == "Employee"){
          const dataEmployee = await Employee.findByPk(input?.deductorUuid, {transaction});
          const body = { 
            ...input,
            deductorUuid: dataEmployee?.uuid,
            deductorName: "",
            deductorType: "",
            deductorDesignation: "",
          };
          if (body.incorporationDate) {
            const dt = new Date(body.incorporationDate);
            if (isNaN(dt)) {
              throw new Throw().customCode(400).customMessage('Invalid incorporationDate').build();
            }
            body.incorporationDate = dt;
          }
  
          await TaxIndividual.update(body, { where: { uuid }, transaction });
        }else{
          const body = { 
            ...input,
            deductorUuid: null,
           };
          if (body.birthDate) {
            const dt = new Date(body.birthDate);
            if (isNaN(dt)) {
              throw new Throw().customCode(400).customMessage('Invalid birthDate').build();
            }
            body.birthDate = dt;
          }
  
          if (body.incorporationDate) {
            const dt = new Date(body.incorporationDate);
            if (isNaN(dt)) {
              throw new Throw().customCode(400).customMessage('Invalid incorporationDate').build();
            }
            body.incorporationDate = dt;
          }
  
          await TaxIndividual.update(body, { where: { uuid }, transaction });
  
        }
        await transaction.commit();
        return 'success update individual tax';
      } else {
        const checking = await Tax.findOne({
          where: { organizationUuid: organizationsUuid },
          transaction
        });
        if (!checking) {
          throw new Throw()
            .customCode(404)
            .customMessage('Individual tax not found for this organization.')
            .build();
        }
        if (checking.taxCompaniesUuid) {
          await Tax.update(
            { taxCompaniesUuid: null },
            { 
              where: { organizationUuid: organizationsUuid }, 
              transaction 
            }
          );
          await TaxCompany.destroy({ 
            where: { uuid: checking.taxCompaniesUuid }, 
            transaction 
          });
        }

        let individualPayload = { 
          ...input,
          deductorUuid: null,
        };

        if (input?.deductorTypeSection == "Employee") {
          const dataEmployee = await Employee.findByPk(input?.deductorUuid, { transaction });
          individualPayload = { 
            ...input,
            deductorUuid: dataEmployee?.uuid,
            deductorName: "",
            deductorType: "",
            deductorDesignation: "",
          };
        }

        if (individualPayload.incorporationDate) {
          const dt = new Date(individualPayload.incorporationDate);
          if (isNaN(dt)) {
            throw new Throw()
              .customCode(400)
              .customMessage('Invalid incorporationDate')
              .build();
          }
          individualPayload.incorporationDate = dt;
        }

        const individualTax = await TaxIndividual.create(individualPayload, { transaction });

        if (!checking) {
          await Tax.create(
            {
              organizationUuid: organizationsUuid,
              taxIndividualUuid: individualTax.uuid
            },
            { transaction }
          );
        } else {
          if (checking.taxIndividualUuid) {
            throw new Throw()
              .customCode(400)
              .customMessage("Individual tax already exists for this organization.")
              .build();
          }

          await Tax.update(
            { taxIndividualUuid: individualTax.uuid },
            { where: { organizationUuid: organizationsUuid }, transaction }
          );
        }

        await transaction.commit();
        return 'success create individual tax';
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}


module.exports = ServiceTax