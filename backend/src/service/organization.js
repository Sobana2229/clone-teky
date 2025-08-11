if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Organizations, sequelize, UserOrganizations, User } = require('../database/models')
const { Throw } = require('../../helper/response')
const ValidationOrganization = require('../validations/organization')

class ServiceOrganization {
  static async create(input, userUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationOrganization(input)
        .withName()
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
}

module.exports = ServiceOrganization