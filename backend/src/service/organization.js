if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Organizations, sequelize, UserOrganizations, User, Departement, Designation, WorkLocation, City, State } = require('../database/models')
const { Throw } = require('../../helper/response')
const ValidationOrganization = require('../validations/organization')

class ServiceOrganization {
  static async createOrganization(input, userUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationOrganization(input)
        .withName("Company")
        .withBusinessLocation()
        .withIndustry()
        .withAddressLine1()
        .withCity()
        .withState()
        .withPincode()
        .withHasRunPayroll()
        .build()

      const { 
        name, 
        addressLine1, 
        businessLocation, 
        city, 
        hasRunPayroll, 
        industry, 
        pincode, 
        state 
      } = input;
      const findOrganization = await UserOrganizations.findOne({ where: { userUuid }, transaction })
      const organization = await Organizations.findOne({ where: { uuid: findOrganization.organizationUuid }, transaction })
      const isFinancial = hasRunPayroll.toLowerCase() === "yes" ? true : false
      
      if(organization) {  
        organization.name = name;
        organization.addressLine1 = addressLine1;
        organization.countryId = businessLocation;
        organization.cityId = city;
        organization.industryUuid = industry;
        organization.postalCode = pincode;
        organization.stateId = state;
        organization.isFinancial = isFinancial;
        await organization.save({ transaction });
      } else {
        await organization.create(
          { 
            name, 
            addressLine1, 
            countryId: businessLocation, 
            cityId: city, 
            industryUuid: industry, 
            postalCode: pincode, 
            stateId: state, 
            isFinancial 
          }, 
          { transaction }
        );
      }

      await User.update(
        { isRegisterDone: true }, 
        { where: { uuid: userUuid }, transaction }
      );
      
      await transaction.commit();
      return "success create Organizations";
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async createOrganizationalStructure(input, type, organizationsUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationOrganization(input)
        .withName(type)
        .build()
        
      if(type?.toLowerCase() === "departement") {
        await Departement.create(
          { 
            name: input.name, 
            organizationUuid: organizationsUuid 
          }, 
          { transaction }
        )
      }else{
        await Designation.create(
          { 
            name: input.name, 
            organizationUuid: organizationsUuid 
          }, 
          { transaction }
        )
      }
      await transaction.commit();
      return `success create ${type?.toUpperCase()}`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async createWorkLocationName(input, organizationsUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationOrganization(input)
        .withWorkLocationName()
        .withAddressLine1()
        .withState()
        .withCity()
        .withPincode()
        .build()
        
      const formData = {
        ...input,
        stateId: input.state,
        cityId: input.city,
        postalCode: input.pincode,
        organizationUuid: organizationsUuid
      };

      await WorkLocation.create(formData, { transaction });
      await transaction.commit();
      return `success create Create Work Location`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async getOrganizationalStructure(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const resultList = {};
      const departementData = await Departement.findAll({
        where: {
          organizationUuid
        },
        transaction
      });
      
      const designationData = await Designation.findAll({
        where: {
          organizationUuid
        },
        transaction
      });
      const formattedDepartementData= departementData.map(c => ({
        value: c.uuid,
        label: `${c.name}`,
      }));
      const formattedDesignationData= designationData.map(c => ({
        value: c.uuid,
        label: `${c.name}`,
      }));
      resultList.departement = formattedDepartementData;
      resultList.designation = formattedDesignationData;

      await transaction.commit();
      return resultList;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getWorkLocation(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const workLocationtData = await WorkLocation.findAll({
        where: {
          organizationUuid
        },
        include: [
          {
            model: City,
          },
          {
            model: State,
          }
        ]
      });
      const formattedWorkLocationtData= workLocationtData.map(c => ({
        value: c.uuid,
        label: `${c.workLocationName}, ${c.addressLine1}, ${c.addressLine2}, ${c.City?.name}, ${c.State?.name}, ${c.postalCode}`,
      }));

      await transaction.commit();
      return formattedWorkLocationtData;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceOrganization