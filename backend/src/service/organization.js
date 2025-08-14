if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { Organizations, sequelize, UserOrganizations, User, Departement, Designation, WorkLocation, City, State, EmployeePortal } = require('../database/models')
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

  static async createOrganizationSetting(input, type, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type.toLowerCase() == "departement"){
        data = this.createDepartement(input, type, organizationUuid);
      };
      if(type.toLowerCase() == "designation"){
        data = this.createDesignation(input, type, organizationUuid);
      };
      if(type.toLowerCase() == "work-location"){
        data = this.createWorkLocationName(input, type, organizationUuid);
      };
       if(type.toLowerCase() == "employee-portal"){
        data = this.createEmployeePortal(input, type, organizationUuid);
      };
      
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async createDepartement(input, type, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationOrganization(input)
        .withName(type)
        .build()
      
      await Departement.create(
        { 
          name: input.name, 
          organizationUuid: organizationUuid 
        }, 
        { transaction }
      )
      await transaction.commit();
      return `success create ${type?.toUpperCase()}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createDesignation(input, type, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationOrganization(input)
        .withName(type)
        .build()
        
      await Designation.create(
        { 
          name: input.name, 
          organizationUuid: organizationUuid 
        }, 
        { transaction }
      )
      await transaction.commit();
      return `success create ${type?.toUpperCase()}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createWorkLocationName(input, type, organizationUuid) {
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
        organizationUuid: organizationUuid
      };

      await WorkLocation.create(formData, { transaction });
      await transaction.commit();
      return `success create ${
        type.split("-")
          .map(word => word.charAt(0).toUpperCase() + word.slice(1)) 
          .join(" ")
      }`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async createEmployeePortal(input, type, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const employeePortalOrg = await EmployeePortal.findOne({
        where: { organizationUuid },
        transaction
      });

      let action = "create";
      if (employeePortalOrg) {
        await EmployeePortal.update(
          {
            isEnable: input.isEnable ?? false
          },
          {
            where: { organizationUuid },
            transaction
          }
        );
        action = "update";
      } else {
        await EmployeePortal.create(
          {
            isEnable: input.isEnable ?? false,
            organizationUuid
          },
          { transaction }
        );
      }

      await transaction.commit();
      return `success ${action} ${type?.toUpperCase()}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // GET
  static async get(organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type.toLowerCase() == "departement"){
        data = this.getDepartement(organizationUuid);
      };
      if(type.toLowerCase() == "designation"){
        data = this.getDesignation(organizationUuid);
      };
      if(type.toLowerCase() == "work-location"){
        data = this.getWorkLocation(organizationUuid);
      };
      if(type.toLowerCase() == "employee-portal"){
        data = this.getEmployeePortal(organizationUuid);
      };

      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getSetting(organizationUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type.toLowerCase() == "departement"){
        data = this.getDepartement(organizationUuid, true);
      };
      if(type.toLowerCase() == "designation"){
        data = this.getDesignation(organizationUuid, true);
      };
      if(type.toLowerCase() == "employee-portal"){
        data = this.getEmployeePortal(organizationUuid, true);
      };
      if(type.toLowerCase() == "work-location"){
        data = this.getWorkLocation(organizationUuid, true);
      };

      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getDepartement(organizationUuid, isSetting = false) {
    const transaction = await sequelize.transaction();
    try {
      const departementData = await Departement.findAll({
        where: { organizationUuid },
        transaction
      });
      await transaction.commit();

      if (!isSetting) {
        return departementData.map(c => ({
          value: c.uuid,
          label: c.name,
        }));
      }
      return departementData;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getDesignation(organizationUuid, isSetting = false) {
    const transaction = await sequelize.transaction();
    try {
      const designationData = await Designation.findAll({
        where: {
          organizationUuid
        },
        transaction
      });
      await transaction.commit();

      if (!isSetting) {
        return designationData.map(c => ({
          value: c.uuid,
          label: c.name,
        }));
      }
      return designationData;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getEmployeePortal(organizationUuid, isSetting = false) {
    const transaction = await sequelize.transaction();
    try {
      const employeePortalStatus = await EmployeePortal.findOne({
        where: {
          organizationUuid
        },
        transaction
      });
      await transaction.commit();
      return employeePortalStatus;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getWorkLocation(organizationUuid, isSetting = false) {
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
      await transaction.commit();

      if (!isSetting) {
        return workLocationtData.map(c => ({
          value: c.uuid,
          label: `${c.workLocationName}, ${c.addressLine1}, ${c.addressLine2}, ${c.City?.name}, ${c.State?.name}, ${c.postalCode}`,
        }));
      }
      return workLocationtData;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceOrganization