if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const path = require("path");
const fs = require("fs");
const { Organizations, sequelize, UserOrganizations, User, Departement, Designation, WorkLocation, City, State, EmployeePortal, Employee, Country, Industry, NatureOfBusiness, BankName, EmployeePersonalDetail, EmployeeSelfInput, EmploymentType, Shift, SenderEmailPreference, EligibilityCriteriaShift, EmployeeCheckInOut } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const ValidationOrganization = require('../validations/organization');
const { parseCSVFromRequest } = require('../../helper/globalHalper');
const { Op } = require('sequelize');
const MiddlewareAuth = require('../middlewares/auth');

class ServiceOrganization {
  static async createOrganization(input, userUuid, auth) {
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
      const findOrganization = await UserOrganizations.findOne({
        where: { userUuid },
        include: [
          {
            model: User,
            attributes: ["name", "email"]
          }
        ],
        transaction
      });
      const organization = await Organizations.findOne({ where: { uuid: findOrganization.organizationUuid }, transaction })
      const isFinancial = hasRunPayroll.toLowerCase() === "yes" ? true : false
      
      if(organization) {  
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Organization Profile',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Edit`)
            .build();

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
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Organization Profile',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Create`)
            .build();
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

      await SenderEmailPreference.create({
        name: findOrganization?.User?.name,
        email: findOrganization?.User?.email,
        organizationUuid: organization?.uuid,
        isPrimary: true,
        isVerified: true
      }, { transaction });

      await transaction.commit();
      return "success create Organizations";
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async createOrganizationSetting(input, type, organizationUuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type.toLowerCase() == "departement"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Department',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Create`)
            .build();
        data = this.serviceDepartement(input, type, organizationUuid);
      };
      if(type.toLowerCase() == "designation"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Designation',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Create`)
            .build();
        data = this.serviceDesignation(input, type, organizationUuid);
      };
      if(type.toLowerCase() == "work-location"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Work Location',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Create`)
            .build();
        data = this.serviceWorkLocationName(input, type, organizationUuid);
      };
      if(type.toLowerCase() == "employee-portal"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Provide Access Protected',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Create`)
            .build();
        data = this.serviceEmployeePortal(input, type, organizationUuid);
      };
      if(type.toLowerCase() == "self-input"){
        data = this.serviceEmployeeSelfServiceInput(input, type, organizationUuid);
      };
      if(type.toLowerCase() == "check-in-out"){
        data = this.serviceEmployeeCheckInOut(input, type, organizationUuid);
      };
      if(type.toLowerCase() == "nature-of-business"){
        data = this.serviceNatureOfBusiness(input, type, organizationUuid);
      };
      if(type.toLowerCase() == "bank-name"){
        data = this.serviceBankName(input, type, organizationUuid);
      };
      
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async updateOrganizationSetting(input, type, organizationUuid, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type.toLowerCase() == "departement"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Department',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        data = this.serviceDepartement(input, type, organizationUuid, uuid);
      };
      if(type.toLowerCase() == "designation"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Designation',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        data = this.serviceDesignation(input, type, organizationUuid, uuid);
      };
      if(type.toLowerCase() == "work-location"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Work Location',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        data = this.serviceWorkLocationName(input, type, organizationUuid, uuid);
      };
      if(type.toLowerCase() == "employee-portal"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Provide Access Protected',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        data = this.serviceEmployeePortal(input, type, organizationUuid, uuid);
      };
      if(type.toLowerCase() == "self-input"){
        data = this.serviceEmployeeSelfServiceInput(input, type, organizationUuid, uuid);
      };
      
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async updateOrganization(input, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      // new ValidationOrganization(input)
      //   .withName("Company")
      //   .withIndustry()
      //   .withAddressLine1()
      //   .withCityUpdate()
      //   .withStateUpdate()
      //   .withPincode()
      //   .withBankAccountName()
      //   .withBankAccountNumber()
      //   .withWebsite()
      //   .withCompanyEmail()
      //   .withCompanyPhone()
      //   .withPhoneCode()
      //   .withFlagIso()
      //   .withDateFormat()
      //   .build()  

      const organizationDetail = await Organizations.findByPk(organizationUuid, {transaction});
      if (!organizationDetail) {
        throw new Throw()
          .customCode(404)
          .customMessage(`Organization not found`)
          .build();
      }

      const parseUuid = (value) => (value && value !== 'undefined' ? value : null);
      
      // ✅ Parse integer fields: convert empty string to null, string numbers to integers
      const parseInteger = (value) => {
        if (!value || value === '' || value === 'undefined') return null;
        const parsed = typeof value === 'string' ? parseInt(value, 10) : value;
        return isNaN(parsed) ? null : parsed;
      };

      const body = {
        name: input?.name,
        industryUuid: parseUuid(input?.industry),
        addressLine1: input?.addressLine1,
        addressLine2: input?.addressLine2,
        stateId: parseInteger(input?.state),
        cityId: parseInteger(input?.city),
        postalCode: input?.pincode,
        bankNameUuid: parseUuid(input?.bankNameUuid),
        natureOfBusinessesUuid: parseUuid(input?.natureOfBusinessesUuid),
        bankAccountName: input?.bankAccountName,
        bankAccountNumber: input?.bankAccountNumber,
        website: input?.website,
        companyEmail: input?.companyEmail,
        companyPhone: input?.companyPhone,
        phoneCode: input?.phoneCode,
        flagIso: input?.flagIso,
        dateFormat: input?.dateFormat,
        workLocationName: input?.workLocationName,
        addressDetail: input?.addressDetail,
        branchName: input?.branchName,
        accountType: input?.accountType,
        currency: input?.currency,
        phoneCodeContactPerson: input?.phoneCodeContactPerson,
        phoneContactPerson: input?.phoneContactPerson,
        workEmailContactPerson: input?.workEmailContactPerson,
        firstName: input?.firstName,
        lastName: input?.lastName,
        designationUuid: parseUuid(input?.designationUuid),
        workLocationUuid: parseUuid(input?.workLocationUuid),
      };
      
      await organizationDetail.update(body, { transaction });
      await transaction.commit();
      return "success update Organizations";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async deleteOrganizationSetting(input, type, organizationUuid, uuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type.toLowerCase() == "departement"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Department',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Delete`)
            .build();
        data = this.serviceDepartement(input, type, organizationUuid, uuid, true);
      };
      if(type.toLowerCase() == "designation"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Designation',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Delete`)
            .build();
        data = this.serviceDesignation(input, type, organizationUuid, uuid, true);
      };
      if(type.toLowerCase() == "work-location"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Work Location',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Delete`)
            .build();
        data = this.serviceWorkLocationName(input, type, organizationUuid, uuid, true);
      };
      if(type.toLowerCase() == "employee-portal"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Provide Access Protected',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Delete`)
            .build();
        data = this.serviceEmployeePortal(input, type, organizationUuid, uuid, true);
      };
      if(type.toLowerCase() == "self-input"){
        data = this.serviceEmployeeSelfServiceInput(input, type, organizationUuid, uuid, true);
      };
      
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async updateFillingLocation(input, organizationUuid, type, auth) {
    const transaction = await sequelize.transaction();
    try {
      const organization = await Organizations.findByPk(organizationUuid, { transaction });
      if (!organization) {
        throw new Throw()
          .customCode(404)
          .customMessage(`Organization not found`)
          .build();
      }
      const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Organization Profile',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Edit`)
            .build();

      await organization.update({ workLocationUuid: input?.workLocationUuid }, { transaction });
      await WorkLocation.update(
        { isAddressFilled: false },
        { where: { organizationUuid }, transaction }
      );
      const workLocation = await WorkLocation.findByPk(input?.workLocationUuid, { transaction });
      if (!workLocation) {
        throw new Throw()
          .customCode(404)
          .customMessage(`WorkLocation not found`)
          .build();
      }
      await workLocation.update({ isAddressFilled: true }, { transaction });
      await transaction.commit();
      return "success update Filling Location";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async serviceDepartement(input, type, organizationUuid, uuid, isDelete=false) {
    const transaction = await sequelize.transaction();
    try {
      if (isDelete) {
        await Departement.destroy({
          where: { uuid },
          transaction,
        });

        await transaction.commit();
        return `success delete ${type?.toUpperCase()}`;
      }
      
      new ValidationOrganization(input)
        .withName(type)
        .withDescription()
        .build()
      
      if(uuid){
        await Departement.update(
          { 
            name: input.name, 
            departmentCode: input.departmentCode, 
            description: input.description 
          }, 
          { where: { uuid }, transaction }
        )
      }else{
        await Departement.create(
          { 
            name: input.name, 
            departmentCode: input.departmentCode, 
            description: input.description, 
            organizationUuid: organizationUuid 
          }, 
          { transaction }
        )
      }
      await transaction.commit();
      return `success ${uuid ? "update" : "create"} ${type?.toUpperCase()}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async serviceDesignation(input, type, organizationUuid, uuid, isDelete=false) {
    const transaction = await sequelize.transaction();
    try {
      if (isDelete) {
        await Designation.destroy({
          where: { uuid },
          transaction,
        });

        await transaction.commit();
        return `success delete ${type?.toUpperCase()}`;
      }
      
      new ValidationOrganization(input)
        .withName(type)
        .build()
      
      if(uuid){
        await Designation.update(
          { 
            name: input.name, 
          }, 
          { where: { uuid }, transaction }
        )
      }else{
        await Designation.create(
          { 
            name: input.name, 
            organizationUuid: organizationUuid 
          }, 
          { transaction }
        )
      }
      await transaction.commit();
      return `success ${uuid ? "update" : "create"} ${type?.toUpperCase()}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async serviceWorkLocationName(input, type, organizationUuid, uuid, isDelete=false) {
    const transaction = await sequelize.transaction();
    try {
      if (isDelete) {
        const checking = await WorkLocation.findOne({
          where: { uuid },
          transaction,
        })
        if(checking?.isAddressFilled){
          const err = new Error("The work location marked as the filing address cannot be deleted.");
          err.name = "Custom";
          err.code = 400;
          throw err;
        }
        await WorkLocation.destroy({
          where: { uuid },
          transaction,
        });

        await transaction.commit();
        return `success delete ${type?.toUpperCase()}`;
      }
      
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
        organizationUuid: organizationUuid,
        addressDetail: input.addressDetail
      };
      
      if(uuid){
        await WorkLocation.update(
          formData, 
          { where: { uuid }, transaction }
        )
      }else{
        await WorkLocation.create(formData, { transaction });
      }
      await transaction.commit();
      return `success ${uuid ? "update" : "create"} ${type?.toUpperCase()}`;
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async serviceEmployeeSelfServiceInput(input, type, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const employeeSelfInput = await EmployeeSelfInput.findOne({
        where: { organizationUuid },
        transaction
      });

      let action = "create";
      if (employeeSelfInput) {
        await EmployeeSelfInput.update(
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
        await EmployeeSelfInput.create(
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

  static async serviceEmployeeCheckInOut(input, type, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const employeeCheckInOut = await EmployeeCheckInOut.findOne({
        where: { organizationUuid },
        transaction
      });

      let action = "create";
      if (employeeCheckInOut) {
        await EmployeeCheckInOut.update(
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
        await EmployeeCheckInOut.create(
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

  static async serviceEmployeePortal(input, type, organizationUuid) {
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

  static async serviceNatureOfBusiness(input, type, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const OrganizationData = await Organizations.findByPk(organizationUuid, {transaction});
      if(!OrganizationData){
        throw new Throw()
          .customCode(404)
          .customMessage(`Organization not found`)
          .build(); 
      }

      await NatureOfBusiness.create(
        {
          name: input.name,
          organizationUuid
        },
        { transaction }
      );

      await transaction.commit();
      return `success Create ${type?.toUpperCase()}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async serviceBankName(input, type, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const OrganizationData = await Organizations.findByPk(organizationUuid, {transaction});
      if(!OrganizationData){
        throw new Throw()
          .customCode(404)
          .customMessage(`Organization not found`)
          .build(); 
      }

      await BankName.create(
        {
          name: input.name,
          organizationUuid
        },
        { transaction }
      );

      await transaction.commit();
      return `success Create ${type?.toUpperCase()}`;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  // GET
  static async getDetail(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const user = await User.findByPk(uuid, {
        attributes: ["email"],
        transaction,
        raw: true,
      });

      const organizationDetail = await Organizations.findByPk(organizationUuid, {
        include: [{ model: Country }, { model: State }, { model: City }, { model: Industry }, { model: Designation }, { model: WorkLocation }],
        transaction,
      });

      // ✅ FIX: Use Employee.citizenCategory instead of EmployeePersonalDetail.citizenshipCategory
      const foreignWorkers = await Employee.count({
        where: {
          organizationUuid,
          citizenCategory: {
            [Op.notIn]: ["Local", "Permanent Resident"],
          },
        },
        transaction,
      });
      
      const localWorkers = await Employee.count({
        where: {
          organizationUuid,
          citizenCategory: {
            [Op.in]: ["Local", "Permanent Resident"],
          },
        },
        transaction,
      });

      if (!organizationDetail) {
        throw new Throw()
          .customCode(404)
          .customMessage(`Organization not found`)
          .build();
      }
      await transaction.commit();

      const orgData = organizationDetail.get({ plain: true });
      const extensions = ['.png', '.jpg', '.jpeg', '.ico'];
      let foundPath = null;
      for (const ext of extensions) {
        const checkPath = path.join(__dirname, "../../public/uploads", organizationUuid, `profiles${ext}`);
        if (fs.existsSync(checkPath)) {
          foundPath = `/uploads/${organizationUuid}/profiles${ext}`;
          break;
        }
      }

      return {
        ...orgData,
        user,
        profileImagePath: foundPath,
        foreignWorkers,
        localWorkers
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async get(organizationUuid, {type}, params, auth) {
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type.toLowerCase() == "departement"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Department',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        data = this.getDepartement({organizationUuid, params});
      };
      if(type.toLowerCase() == "employee-type"){
        data = this.getEmployeeType({organizationUuid});
      };
      if(type.toLowerCase() == "shift"){
        data = this.getShift({organizationUuid});
      };
      if(type.toLowerCase() == "employee"){
        data = this.getEmployee({organizationUuid});
      };
      if(type.toLowerCase() == "designation"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Designation',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        data = this.getDesignation({organizationUuid});
      };
      if(type.toLowerCase() == "work-location"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Work Location',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        data = this.getWorkLocation({organizationUuid});
      };
      if(type.toLowerCase() == "city"){
        data = this.getCity({organizationUuid, params});
      };
      if(type.toLowerCase() == "employee-portal"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Provide Access Protected',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        data = this.getEmployeePortal({organizationUuid});
      };
      if(type.toLowerCase() == "self-input"){
        data = this.getEmployeeSelfServiceInput({organizationUuid});
      };
      if(type.toLowerCase() == "nature-of-business"){
        data = this.getNatureOfBusiness({organizationUuid});
      };
      if(type.toLowerCase() == "bank-name"){
        data = this.getBankName({organizationUuid});
      };

      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getSetting(organizationUuid, {type, pagination}, uuid, auth) {  
    const transaction = await sequelize.transaction();
    try {
      let data;
      if(type.toLowerCase() == "departement"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Department',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();

        data = this.getDepartement({organizationUuid, isSetting: true, pagination, uuid});
      };
      if(type.toLowerCase() == "designation"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Designation',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        data = this.getDesignation({organizationUuid, isSetting: true, pagination, uuid});
      };
      if(type.toLowerCase() == "employee-portal"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Provide Access Protected',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        data = this.getEmployeePortal({organizationUuid, isSetting: true});
      };
      if(type.toLowerCase() == "self-input"){
        data = this.getEmployeeSelfServiceInput({organizationUuid, isSetting: true});
      };
      if(type.toLowerCase() == "check-in-out"){
        data = this.getEmployeeEmployeeCheckInOut({organizationUuid, isSetting: true});
      };
      if(type.toLowerCase() == "work-location"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Work Location',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        data = this.getWorkLocation({organizationUuid, isSetting: true, pagination, uuid});
      };

      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getDepartement({organizationUuid, isSetting = false, pagination, uuid, params}) {
    const transaction = await sequelize.transaction();
    try {
      if(uuid){
        const departementData = await Departement.findByPk(uuid);
        return departementData;
      }
      if (!isSetting) {
        const {field, disabledDuplicate, eligibilityCriteria, currentShiftUuid} = params;
        let parsedEligibilityCriteria = null;
        
        if(eligibilityCriteria) {
          try {
            parsedEligibilityCriteria = JSON.parse(eligibilityCriteria);
          } catch (error) {
            parsedEligibilityCriteria = null;
          }
        }
        
        if(field === 'Departments' && disabledDuplicate){ 
          const whereCondition = { 
            organizationUuid,
            field: 'Departments',
          };
          
          if(currentShiftUuid) {
            whereCondition.shiftUuid = {
              [Op.ne]: currentShiftUuid
            };
          }
          
          const existingData = await EligibilityCriteriaShift.findAll({
            where: whereCondition,
            attributes: ["departmentUuid"],
            transaction
          });

          const existingDepartmentUuids = existingData.map(item => item.departmentUuid).filter(Boolean);
          
          let currentlySelectedDepartmentUuids = [];
          if(parsedEligibilityCriteria) {
            if(Array.isArray(parsedEligibilityCriteria)) {
              if(parsedEligibilityCriteria[0] && typeof parsedEligibilityCriteria[0] === 'object') {
                parsedEligibilityCriteria.forEach(criteria => {
                  if(criteria.field === 'Departments' && criteria.value && Array.isArray(criteria.value)) {
                    currentlySelectedDepartmentUuids.push(...criteria.value.map(v => v.value));
                  }
                });
              } else {
                currentlySelectedDepartmentUuids = parsedEligibilityCriteria;
              }
            }
          }
          
          let whereQuery = { organizationUuid };
          
          if(currentlySelectedDepartmentUuids.length > 0) {
            whereQuery[Op.or] = [
              { uuid: { [Op.in]: currentlySelectedDepartmentUuids } },
              { uuid: { [Op.notIn]: existingDepartmentUuids } }
            ];
          } else {
            whereQuery.uuid = { [Op.notIn]: existingDepartmentUuids };
          }
          
          const departementData = await Departement.findAll({
            where: whereQuery,
            order: [['createdAt', 'DESC']],
            transaction
          });
          
          await transaction.commit();
          return departementData.map(c => ({
            value: c.uuid,
            label: c.name,
          }));
        }
        
        const departementData = await Departement.findAll({
          where: { organizationUuid },
          order: [['createdAt', 'DESC']],
          transaction
        });
        
        await transaction.commit();
        return departementData.map(c => ({
          value: c.uuid,
          label: c.name,
        }));
      }

      const { page, limit, offset } = pagination;
      const departementData = await Departement.findAll({
        where: { organizationUuid },
        offset,
        limit,
        order: [['createdAt', 'DESC']],
        transaction
      });
      const employeesPerDept = await Employee.findAll({
        attributes: [
          'departementUuid',
          [sequelize.fn('COUNT', sequelize.col('uuid')), 'totalEmployee']
        ],
        where: { organizationUuid },
        group: ['departementUuid'],
        raw: true,
        transaction
      });
      const employeeMap = Object.fromEntries(
        employeesPerDept.map(e => [e.departementUuid, parseInt(e.totalEmployee, 10)])
      );
      const mergedData = departementData.map(d => ({
        ...d.get({ plain: true }),
        totalEmployee: employeeMap[d.uuid] || 0
      }));

      const totalData = await Departement.count({
        where: { organizationUuid },
        transaction
      });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      await transaction.commit();

      return new List(mergedData)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getEmployeeType({organizationUuid, isSetting = false, pagination, uuid}) {
    const transaction = await sequelize.transaction();
    try {
      if (!isSetting) {
        const employmentTypeData = await EmploymentType.findAll({
          transaction
        });       
        await transaction.commit();
        return employmentTypeData.map(c => ({
          value: c.uuid,
          label: c.name,
        }));
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getEmployee({organizationUuid, isSetting = false, pagination, uuid}) {
    const transaction = await sequelize.transaction();
    try {
      if (!isSetting) {
        const employeeData = await Employee.findAll({
          transaction
        });       
        await transaction.commit();
        return employeeData.map(c => ({
          value: c.uuid,
          label: `${c.firstName} ${c.middleName} ${c.lastName}`,
        }));
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getShift({organizationUuid, isSetting = false, pagination, uuid}) {
    const transaction = await sequelize.transaction();
    try {
      if (!isSetting) {
        const shiftData = await Shift.findAll({
          transaction
        });       
        await transaction.commit();
        return shiftData.map(c => ({
          value: c.uuid,
          label: c.shiftName,
        }));
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getDesignation({organizationUuid, isSetting = false, pagination, uuid}) {
    const transaction = await sequelize.transaction();
    try {
      if(uuid){
        const designationData = await Designation.findByPk(uuid);
        return designationData;
      }
      if (!isSetting) {
        const designationData = await Designation.findAll({
          where: { organizationUuid },
          order: [['createdAt', 'DESC']],
          transaction
        });
        await transaction.commit();
        return designationData.map(c => ({
          value: c.uuid,
          label: c.name,
        }));
      }

      const { page, limit, offset } = pagination;
      const designationData = await Designation.findAll({
        where: { organizationUuid },
        offset,
        limit,
        order: [['createdAt', 'DESC']],
        transaction
      });
      const employeesPerDept = await Employee.findAll({
        attributes: [
          'designationUuid',
          [sequelize.fn('COUNT', sequelize.col('uuid')), 'totalEmployee']
        ],
        where: { organizationUuid },
        group: ['designationUuid'],
        raw: true,
        transaction
      });
      const employeeMap = Object.fromEntries(
        employeesPerDept.map(e => [e.designationUuid, parseInt(e.totalEmployee, 10)])
      );
      const mergedData = designationData.map(d => ({
        ...d.get({ plain: true }),
        totalEmployee: employeeMap[d.uuid] || 0
      }));

      const totalData = await Designation.count({
        where: { organizationUuid },
        transaction
      });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      await transaction.commit();

      return new List(mergedData)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getEmployeeSelfServiceInput({organizationUuid, isSetting = false}) {
    const transaction = await sequelize.transaction();
    try {
      const employeeSelfInputStatus = await EmployeeSelfInput.findOne({
        where: {
          organizationUuid
        },
        transaction
      });

      await transaction.commit();
      return employeeSelfInputStatus;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getEmployeeEmployeeCheckInOut({organizationUuid, isSetting = false}) {
    const transaction = await sequelize.transaction();
    try {
      const employeeCheckInOut = await EmployeeCheckInOut.findOne({
        where: {
          organizationUuid
        },
        transaction
      });

      await transaction.commit();
      return employeeCheckInOut;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getEmployeePortal({organizationUuid, isSetting = false}) {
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

  static async getWorkLocation({organizationUuid, isSetting = false, pagination, uuid}) {
    const transaction = await sequelize.transaction();
    try {
      if(uuid){
        const workLocationData = await WorkLocation.findByPk(uuid);
        return workLocationData;
      }
      if (!isSetting) {
        const workLocationData = await WorkLocation.findAll({
          where: { organizationUuid },
          include: [{model: City},{model: State}],
          order: [['createdAt', 'DESC']],
          transaction
        });
        await transaction.commit();
        return workLocationData.map(c => ({
          value: c.uuid,
          label: `${c.workLocationName}, ${c.addressLine1}, ${c.addressLine2}, ${c.City?.name}, ${c.State?.name}, ${c.postalCode}`,
        }));
      }

      const { page, limit, offset } = pagination;
      const workLocationData = await WorkLocation.findAll({
        where: { organizationUuid },
        include: [{model: City},{model: State}],
        offset,
        limit,
        order: [['createdAt', 'ASC']],
        transaction
      });
      const employeesPerDept = await Employee.findAll({
        attributes: [
          'workLocationUuid',
          [sequelize.fn('COUNT', sequelize.col('uuid')), 'totalEmployee']
        ],
        where: { organizationUuid },
        group: ['workLocationUuid'],
        raw: true,
        transaction
      });
      const employeeMap = Object.fromEntries(
        employeesPerDept.map(e => [e.workLocationUuid, parseInt(e.totalEmployee, 10)])
      );
      const mergedData = workLocationData.map(d => ({
        ...d.get({ plain: true }),
        totalEmployee: employeeMap[d.uuid] || 0
      }));

      const totalData = await WorkLocation.count({
        where: { organizationUuid },
        transaction
      });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      await transaction.commit();

      return new List(mergedData)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      throw error;
    }
  }

  static async getCity({organizationUuid, isSetting = false, pagination, uuid, params}) {
    const transaction = await sequelize.transaction();
    try {
      if (!isSetting) {
        const {field, disabledDuplicate, eligibilityCriteria, currentShiftUuid} = params;
        let parsedEligibilityCriteria = null;
        
        if(eligibilityCriteria) {
          try {
            parsedEligibilityCriteria = JSON.parse(eligibilityCriteria);
          } catch (error) {
            parsedEligibilityCriteria = null;
          }
        }
        
        if(field === 'Locations' && disabledDuplicate){ 
          const whereCondition = { 
            organizationUuid,
            field: 'Locations',
          };
          
          if(currentShiftUuid) {
            whereCondition.shiftUuid = {
              [Op.ne]: currentShiftUuid
            };
          }
          
          const existingData = await EligibilityCriteriaShift.findAll({
            where: whereCondition,
            attributes: ["cityId"],
            transaction
          });

          const existingCityIds = existingData.map(item => item.cityId).filter(Boolean);
          
          let currentlySelectedCityIds = [];
          if(parsedEligibilityCriteria) {
            if(Array.isArray(parsedEligibilityCriteria)) {
              if(parsedEligibilityCriteria[0] && typeof parsedEligibilityCriteria[0] === 'object') {
                parsedEligibilityCriteria.forEach(criteria => {
                  if(criteria.field === 'Locations' && criteria.value && Array.isArray(criteria.value)) {
                    currentlySelectedCityIds.push(...criteria.value.map(v => v.value));
                  }
                });
              } else {
                currentlySelectedCityIds = parsedEligibilityCriteria;
              }
            }
          }
          
          let cityWhereQuery = {};
          
          if(currentlySelectedCityIds.length > 0) {
            cityWhereQuery[Op.or] = [
              { id: { [Op.in]: currentlySelectedCityIds } },
              { id: { [Op.notIn]: existingCityIds } }
            ];
          } else {
            cityWhereQuery.id = { [Op.notIn]: existingCityIds };
          }
          
          const cityList = await WorkLocation.findAll({
            where: { organizationUuid }, 
            include: [{
              model: City,
              where: cityWhereQuery
            }],
            transaction
          });
          
          await transaction.commit();
          return cityList.map(c => ({
            value: c?.City?.id,
            label: c?.workLocationName,
          }));
        }
      }

      const cityList = await WorkLocation.findAll({
        where: {organizationUuid}, 
        include: [{model: City}],
        transaction
      });
      
      await transaction.commit();
      return cityList.map(c => ({
        value: c?.City?.id,
        label: c?.City?.name,
      }));
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getNatureOfBusiness({organizationUuid, isSetting = false, pagination, uuid}) {
    const transaction = await sequelize.transaction();
    try {
      if(uuid){
        const natureOfBusinessData = await NatureOfBusiness.findByPk(uuid);
        return natureOfBusinessData;
      }
      if (!isSetting) {
        const natureOfBusinessData = await NatureOfBusiness.findAll({
          where: { organizationUuid },
          order: [['createdAt', 'DESC']],
          transaction
        });
        await transaction.commit();
        return natureOfBusinessData.map(c => ({
          value: c.uuid,
          label: c.name,
        }));
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getBankName({organizationUuid, isSetting = false, pagination, uuid}) {
    const transaction = await sequelize.transaction();
    try {
      if(uuid){
        const bankNameData = await BankName.findByPk(uuid);
        return bankNameData;
      }
      if (!isSetting) {
        const bankNameData = await BankName.findAll({
          where: { organizationUuid },
          order: [['createdAt', 'DESC']],
          transaction
        });
        await transaction.commit();
        return bankNameData.map(c => ({
          value: c.uuid,
          label: c.name,
        }));
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async uploadFile(req, type, organizationsUuid, auth) {
    const transaction = await sequelize.transaction();
    try {
      const { csvData, fileName } = await parseCSVFromRequest(req);
      if (!csvData || csvData.length === 0) {
        throw new Throw()
          .customCode(404)
          .customMessage("CSV Empty")
          .build();
      }
      if (type === "designation") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Designation',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        const firstRowKeys = Object.keys(csvData[0]);
        if (!firstRowKeys.includes("Designation Name")) {
          throw new Throw()
            .customCode(404)
            .customMessage(`CSV validation failed. Required column "Designation Name" is missing. Found columns: ${firstRowKeys.join(", ")}`)
            .build();
        }
        const designationsToCreate = csvData
          .filter(row => row['Designation Name'] && row['Designation Name'].trim())
          .map(row => ({
            name: row['Designation Name'].trim(),
            organizationUuid: organizationsUuid
          }));
        
        if (designationsToCreate.length === 0) {
          throw new Throw()
            .customCode(404)
            .customMessage(`No valid designation data found in CSV`)
            .build();
        }
        
        await Designation.bulkCreate(
          designationsToCreate, 
          { transaction }
        );
      }
      if (type === "departement") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Department',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();

        const firstRowKeys = Object.keys(csvData[0]);
        if (!firstRowKeys.includes("Department Name") || !firstRowKeys.includes("Department Code")) {
          throw new Throw()
            .customCode(404)
            .customMessage(
              `CSV validation failed. Required columns "Department Name" and "Department Code" are missing. Found columns: ${firstRowKeys.join(", ")}`
            )
            .build();
        }

        const departmentsToCreate = csvData
          .filter(row => row["Department Name"] && row["Department Name"].trim())
          .map(row => ({
            name: row["Department Name"].trim(),
            departmentCode: row["Department Code"] ? row["Department Code"].trim() : null,
            organizationUuid: organizationsUuid,
            description: row["Description"] ? row["Description"].trim() : null,
          }));

        if (departmentsToCreate.length === 0) {
          throw new Throw()
            .customCode(404)
            .customMessage("No valid department data found in CSV")
            .build();
        }

        await Departement.bulkCreate(departmentsToCreate, { transaction });
      }
      if (type === "work-location") {
        const hasPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid,
          'Work Location',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        const firstRowKeys = Object.keys(csvData[0]);
        const requiredColumns = ["Worklocation Name", "Worklocation City", "Worklocation StateCode"];
        const missingColumns = requiredColumns.filter(col => !firstRowKeys.includes(col));
        
        if (missingColumns.length > 0) {
          throw new Throw()
            .customCode(404)
            .customMessage(
              `CSV validation failed. Required columns ${missingColumns.map(col => `"${col}"`).join(", ")} are missing. Found columns: ${firstRowKeys.join(", ")}`
            )
            .build();
        }
        const dataOrganizations = await Organizations.findByPk(organizationsUuid, {
          include: [
            {
              model: Country,
              attributes: ['name']
            }
          ],
          transaction
        });
        
        if (!dataOrganizations) {
          throw new Throw()
            .customCode(404)
            .customMessage("Organization not found")
            .build();
        }
        const listState = await State.findAll({
          where: {
            country_id: dataOrganizations.countryId
          },
          transaction,
        });

        const workLocationsToCreate = [];
        const validationErrors = [];
        for (let i = 0; i < csvData.length; i++) {
          const element = csvData[i];
          const rowNumber = i + 1;
          if (!element["Worklocation Name"] || !element["Worklocation Name"].trim()) {
            validationErrors.push(`Row ${rowNumber}: Worklocation Name is required`);
            continue;
          }
          const targetState = listState.filter(
            (state) => state.name === element["Worklocation City"]
          );

          if (!targetState[0]) {
            validationErrors.push(`Row ${rowNumber}: State "${element["Worklocation City"]}" not found in ${dataOrganizations.Country.name}`);
            continue;
          }
          const listCity = await City.findAll({
            where: {
              state_id: targetState[0].id
            },
            transaction,
          });
          const targetCity = listCity.filter(
            (city) => city.name === element["Worklocation StateCode"]
          );

          if (!targetCity[0]) {
            validationErrors.push(`Row ${rowNumber}: City "${element["Worklocation StateCode"]}" not found in state "${element["Worklocation City"]}", ${dataOrganizations.Country.name}`);
            continue;
          }
          const workLocationData = {
            workLocationName: element["Worklocation Name"].trim(),
            addressLine1: element["Worklocation AddressLine1"] ? element["Worklocation AddressLine1"].trim() : null,
            addressLine2: element["Worklocation AddressLine2"] ? element["Worklocation AddressLine2"].trim() : null,
            organizationUuid: organizationsUuid,
            stateId: targetState[0].id,
            cityId: targetCity[0].id,
            postalCode: element["Worklocation PostalCode"] ? element["Worklocation PostalCode"].trim() : null,
            status: "active"
          };
          workLocationsToCreate.push(workLocationData);
        }

        if (validationErrors.length > 0) {
          throw new Throw()
            .customCode(400)
            .customMessage(`CSV validation failed:\n${validationErrors.join('\n')}`)
            .build();
        }

        if (workLocationsToCreate.length === 0) {
          throw new Throw()
            .customCode(404)
            .customMessage("No valid work location data found in CSV")
            .build();
        }
        await WorkLocation.bulkCreate(workLocationsToCreate, { transaction });
      }
      
      await transaction.commit();
      return "File uploaded and processed successfully";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceOrganization