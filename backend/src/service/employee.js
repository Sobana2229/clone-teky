if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const dayjs = require('dayjs');
const mailer = require('../config/nodemailer')
const { 
  Role, 
  sequelize, 
  Employee, 
  Designation, 
  Departement, 
  EmployeeOrganizationInvitation, 
  Organizations, 
  EmployeePortal,
  EmployeePersonalDetail,
  EducationDetail,
  WorkExperience,
  SalaryDetail,
  SalaryDetailComponent,
  EmploymentType,
  AttendanceEmployee,
  WorkLocation,
  EligibilityCriteriaShift,
  Sequelize,
  Shift,
  City,
  State,
  Country,
  ShiftEmployee,
  SalaryDetailRevise,
  SalaryComponentReimbursement,
  AttendanceBreak,
  AttendanceBreakApplicableShift,
  BreakEmployee
} = require('../database/models')
const { generateOtp } = require('../../helper/otp')
const { Throw, List } = require('../../helper/response')
const ValidationUser = require('../validations/user')
const path = require('path')
const fs = require('fs')
const { encode, generate8Chars } = require('../../helper/crypto')
const { sign } = require('../../helper/jwt')
const { Op } = require('sequelize');
const { updateStepCompletion } = require('../../helper/globalHalper');
const ValidationEmpoyee = require('../validations/employee');
const baseUrl = process.env.BASE_URL

class ServiceEmployee {
  static async list(pagination, filter, organizationsUuid, all) {
    try {
      if (all) {
        const where = { organizationUuid: organizationsUuid };        
        const data = await Employee.findAll({
          where,
          order: [["createdAt", "DESC"]],
          attributes: [
            "uuid",
            "employeeId",
            "email",
            "status",
            "firstName",
            "middleName",
            "lastName",
            "stepComplated",
            "isEnablePortalAccess",
            "createdAt",
            "updatedAt",
          ],
          include: [
            { model: EmployeePersonalDetail },
            { model: Designation },
            { model: Departement }
          ],
        });
        return data;
      }

      const { workLocationUuid, designationUuid, departementUuid, status } = filter;
      const { page, limit, offset } = pagination;

      const where = { organizationUuid: organizationsUuid };
      if (workLocationUuid) where.workLocationUuid = workLocationUuid;
      if (designationUuid) where.designationUuid = designationUuid;
      if (departementUuid) where.departementUuid = departementUuid;
      if (status && status !== "all") where.status = status;

      const totalData = await Employee.count({ where });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);

      const data = await Employee.findAll({
        where,
        order: [["createdAt", "DESC"]],
        attributes: [
          "uuid",
          "employeeId",
          "email",
          "status",
          "firstName",
          "middleName",
          "lastName",
          "stepComplated",
          "isEnablePortalAccess",
          "createdAt",
          "updatedAt",
        ],
        include: [
          { model: EmployeePersonalDetail },
          { model: Designation },
          { model: Departement }
        ],
        offset,
        limit,
      });

      return new List(data)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      throw error;
    }
  }

  static async getOne(uuid) {
    try {
      const data = await Employee.findByPk(uuid, {
        attributes: ["uuid", "firstName", "middleName", "lastName", "stepComplated"],
      });
      return data;
    } catch (error) {
      throw error;
    }
  }

  static async getOptions(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const employeeData = await Employee.findAll({
        where: { organizationUuid },
        include: [
          {model: EmployeePersonalDetail, attirbutes: ['idNumber']},
        ],
        order: [['createdAt', 'DESC']],
        transaction
      });
      await transaction.commit();
      return employeeData.map(c => ({
        value: c.uuid,
        label: `${c.firstName} ${c.middleName} ${c.lastName}`,
        additionalInfo: c?.employeeId || ''
      }));
    } catch (error) {
      throw error
    }
  }

  static async create(input, organizationsUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationUser(input)
        .withFirstName()
        .withMiddleName()
        .withLastName()
        .withJoinDate()
        // .withPhoneNumber()
        .withGender()
        .withWorkLocation()
        .withDesignation()
        .withDepartement()
        .withEmail()
        .withStepComplated()
        .withEmployeeId()
        .build()

      const checkStatusEnablePortal = await EmployeePortal.findOne({ 
        where: { 
          organizationUuid: organizationsUuid,
        }, 
        transaction 
      });
      if(input?.isEnablePortalAccess && !checkStatusEnablePortal?.isEnable){
        const err = new Error("Please Enable Employee Portal Access First");
        err.name = "Custom";
        err.code = 400;
        throw err;
      }
      
      const defaultRole = await Role.findOne({ where: { name: "DEFAULT" }, transaction });
      const code = `PaSs${generate8Chars()}${generateOtp()}#!@`;
      const formData = {
        ...input,
        employeeId: input?.employeeId.toLowerCase(),
        spkAccountNumber: input?.spkAccountNumber.toLowerCase(),
        status: "active",
        password: code,
        isEnablePortalAccess: input?.isEnablePortalAccess || false,
        roleUuid: defaultRole?.uuid,
        organizationUuid: organizationsUuid,
      };
      const newEmployee = await Employee.create(formData, { transaction });
      
      if(input?.isEnablePortalAccess){
        const organization = await Organizations.findByPk(organizationsUuid, { transaction });
        const invitaion = await EmployeeOrganizationInvitation.create({
          organizationUuid: organizationsUuid,
          employeeUuid: newEmployee?.uuid,
        }, { transaction });
        
        const invitationCode = sign({ uuid: invitaion?.uuid }, '24h', process.env.JWT_SECRET)
        const linkFormat = `${baseUrl}/invite-employee/${invitationCode}`
        const viewsPath = path.join(__dirname, '../views/inviteEmployee.html');
        let viewsTemplate = fs.readFileSync(viewsPath, 'utf-8');
        viewsTemplate = viewsTemplate.replace('{{link}}', linkFormat);
        viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
        viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
        viewsTemplate = viewsTemplate.replace('{{password}}', code);
        await mailer.sendMail({
          from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
          to: `${formData?.email}`,
          subject: "Tekydoct Payroll - OTP",
          html: viewsTemplate
        });
      }

      await transaction.commit();
      return {uuid: newEmployee?.uuid, msg: "Success Create Employee"};
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async update(input, organizationsUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      if (input?.isEnablePortalAccess !== undefined) {
        const checking = await Employee.findOne({
          where: {
            uuid,
            organizationUuid: organizationsUuid
          },
          transaction
        });
        if (checking) {
          checking.isEnablePortalAccess = input.isEnablePortalAccess;
          await checking.save({ transaction });
          await transaction.commit();
          return "Success Update Employee Portal Access";
        } else {
          await transaction.rollback();
          return "Employee not found";
        }
      }
      
      new ValidationEmpoyee(input)
        .withDateOfBirth()
        .withGender()
        .withFirstName()
        .withLastName()
        .withEmailAddress()
        .withDepartement()
        .withWorkLocation()
        .withDesignation()
        .withDateOfJoining()
        .withRole()
        .withEmploymentType()
        .withEmployeeStatus()
        .withAboutMe()
        .withIcNumber()
        .withDrivingLicense()
        .withPassportNumber()
        .withPhoneNumber()
        .withPersonalMobile()
        .withPresentAddressLine1()
        .withPresentCity()
        .withPresentState()
        .withPresentCountry()
        .withPresentPostCode()
        .withPermanentAddressLine1()
        .withPermanentCity()
        .withPermanentState()
        .withPermanentCountry()
        .withPermanentPostCode()
        .build()

      const parseDate = (dateValue) => {
        if (!dateValue) return null;
        const parsedDate = new Date(dateValue);
        return isNaN(parsedDate.getTime()) ? null : parsedDate;
      };

      const parseInteger = (intValue) => {
        if (!intValue || intValue === '') return null;
        const parsedInt = parseInt(intValue, 10);
        return isNaN(parsedInt) ? null : parsedInt;
      };

      const checkingEmployee = await Employee.findOne({
        where: {
          uuid,
          organizationUuid: organizationsUuid
        },
        transaction
      });
      if (!checkingEmployee) {
        throw new Error('Employee not found');
      }
      await checkingEmployee.update(input, { transaction });
      
      const checking = await EmployeePersonalDetail.findOne({ 
        where: { 
          employeeUuid: uuid, 
          organizationUuid: organizationsUuid 
        }, 
        transaction 
      });

      const employeeData = {
        ...input,
        probationEndDate: parseDate(input?.probationEndDate),
        dateOfExit: parseDate(input?.dateOfExit),
        workPermitExpiry: parseDate(input?.workPermitExpiry),
        dateOfBirth: parseDate(input?.dateOfBirth),
        age: parseInteger(input?.age),
        spk: input?.statutoryComponents?.spk || false,
        employeeUuid: uuid,
        organizationUuid: organizationsUuid,
      };

      let employeePersonalDetail;
      if (checking) {
        await checking.update(employeeData, { transaction });
        employeePersonalDetail = checking;
      } else {
        employeePersonalDetail = await EmployeePersonalDetail.create(employeeData, { transaction });
      }

      // Process Education Details
      const educations = input?.educationDetails;
      if (educations && Array.isArray(educations)) {
        await EducationDetail.destroy({
          where: {
            employeePersonalDetailUuid: employeePersonalDetail.uuid,
            organizationUuid: organizationsUuid
          },
          transaction
        });

        for (const education of educations) {
          if (education && Object.keys(education).length > 0) {
            await EducationDetail.create({
              ...education,
              dateOfCompletion: parseDate(education?.dateOfCompletion),
              employeePersonalDetailUuid: employeePersonalDetail.uuid,
              organizationUuid: organizationsUuid
            }, { transaction });
          }
        }
      }

      // Process Work Experiences
      const workExperiences = input?.workExperiences;
      if (workExperiences && Array.isArray(workExperiences)) {
        await WorkExperience.destroy({
          where: {
            employeePersonalDetailUuid: employeePersonalDetail.uuid,
            organizationUuid: organizationsUuid
          },
          transaction
        });
        for (const workExp of workExperiences) {
          if (workExp && Object.keys(workExp).length > 0) {
            await WorkExperience.create({
              ...workExp,
              fromDate: parseDate(workExp?.fromDate),
              toDate: parseDate(workExp?.toDate),
              isRelevant: workExp?.relevant === "Yes" ? true : false,
              employeePersonalDetailUuid: employeePersonalDetail.uuid,
              organizationUuid: organizationsUuid
            }, { transaction });
          }
        }
      }

      const employeeStepCompletion = await Employee.findByPk(
        employeePersonalDetail.employeeUuid,
        { transaction }
      );
      if (employeeStepCompletion) {
        employeeStepCompletion.stepComplated = updateStepCompletion(
          employeeStepCompletion.stepComplated, 
          3
        );
        await employeeStepCompletion.save({ transaction });
      }
      
      await transaction.commit();
      return checking ? "Success Update Employee" : "Success Create Employee";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async updateSalaryDetail(input, organizationsUuid, uuid, isRevise=false) {
    const transaction = await sequelize.transaction();
    try {
      if(isRevise){
        // flow revise
        const checking = await Employee.findOne({
          where: { uuid: uuid, organizationUuid: organizationsUuid },
          transaction
        });
        
        if (!checking) {
          throw new Throw()
            .customCode(404)
            .customMessage("Employee not found")
            .build();
        }

        const body = {
          ...input,
          organizationUuid: organizationsUuid,
          employeeUuid: uuid,
          effectiveDate: input.revisedSalaryEffectiveFrom,
          revisePercetage: input.revisePercetage,
          revisionType: input.revisionType,
        };

        let existingRevision = await SalaryDetailRevise.findOne({
          where: {
            organizationUuid: organizationsUuid,
            employeeUuid: uuid,
          },
          transaction
        });

        let salaryDetailRevise;
        let salaryDetailReviseUuid;

        if (existingRevision) {
          salaryDetailRevise = await existingRevision.update(body, { transaction });
          salaryDetailReviseUuid = existingRevision.uuid;

          // Delete existing SalaryDetailComponent for this revision
          await SalaryDetailComponent.destroy({
            where: {
              salaryDetailReviseUuid: salaryDetailReviseUuid
            },
            transaction
          });
        } else {
          salaryDetailRevise = await SalaryDetailRevise.create(body, { transaction });
          salaryDetailReviseUuid = salaryDetailRevise.uuid;
        }

        // Get existing SalaryDetail for reference
        const existingSalaryDetail = await SalaryDetail.findOne({
          where: { employeeUuid: uuid, organizationUuid: organizationsUuid },
          transaction
        });

        if (!existingSalaryDetail) {
          throw new Throw()
            .customCode(404)
            .customMessage("Existing salary detail not found")
            .build();
        }

        const salaryDetailUuid = existingSalaryDetail.uuid;

        // Helper function
        const getAmountOrPercentage = (amount, percentage) => {
          if (amount !== null && amount !== undefined && amount !== '') {
            return amount.toString();
          }
          if (percentage !== null && percentage !== undefined && percentage !== '') {
            return percentage.toString();
          }
          return '0';
        };

        // Handle Basic Component
        if (input?.selectedBasicComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedBasicComponent,
            amount: getAmountOrPercentage(input?.basicAmount, input?.basicPercentage),
            type: "Basic"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle House Rent Allowance Component
        if (input?.selectedHouseRentAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedHouseRentAllowanceComponent,
            amount: getAmountOrPercentage(input?.hraAmount, input?.hraPercentage),
            type: "House Rent Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Dearness Allowance Component
        if (input?.selectedDearnessAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedDearnessAllowanceComponent,
            amount: getAmountOrPercentage(input?.dearnessAllowanceAmount, input?.dearnessAllowancePercentage),
            type: "Dearness Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Conveyance Allowance Component
        if (input?.selectedConveyanceAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedConveyanceAllowanceComponent,
            amount: getAmountOrPercentage(input?.conveyanceAllowanceAmount, input?.conveyanceAllowancePercentage),
            type: "Conveyance Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Children Education Allowance Component
        if (input?.selectedChildrenEducationAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedChildrenEducationAllowanceComponent,
            amount: getAmountOrPercentage(input?.childrenEducationAllowanceAmount, input?.childrenEducationAllowancePercentage),
            type: "Children Education Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Hostel Expenditure Allowance Component
        if (input?.selectedHostelExpenditureAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedHostelExpenditureAllowanceComponent,
            amount: getAmountOrPercentage(input?.hostelExpenditureAllowanceAmount, input?.hostelExpenditureAllowancePercentage),
            type: "Hostel Expenditure Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Transport Allowance Component
        if (input?.selectedTransportAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedTransportAllowanceComponent,
            amount: getAmountOrPercentage(input?.transportAllowanceAmount, input?.transportAllowancePercentage),
            type: "Transport Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Helper Allowance Component
        if (input?.selectedHelperAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedHelperAllowanceComponent,
            amount: getAmountOrPercentage(input?.helperAllowanceAmount, input?.helperAllowancePercentage),
            type: "Helper Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Travelling Allowance Component
        if (input?.selectedTravellingAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedTravellingAllowanceComponent,
            amount: getAmountOrPercentage(input?.travellingAllowanceAmount, input?.travellingAllowancePercentage),
            type: "Travelling Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Uniform Allowance Component
        if (input?.selectedUniformAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedUniformAllowanceComponent,
            amount: getAmountOrPercentage(input?.uniformAllowanceAmount, input?.uniformAllowancePercentage),
            type: "Uniform Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Daily Allowance Component
        if (input?.selectedDailyAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedDailyAllowanceComponent,
            amount: getAmountOrPercentage(input?.dailyAllowanceAmount, input?.dailyAllowancePercentage),
            type: "Daily Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle City Compensatory Allowance Component
        if (input?.selectedCityCompensatoryAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedCityCompensatoryAllowanceComponent,
            amount: getAmountOrPercentage(input?.cityCompensatoryAllowanceAmount, input?.cityCompensatoryAllowancePercentage),
            type: "City Compensatory Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Overtime Allowance Component
        if (input?.selectedOvertimeAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedOvertimeAllowanceComponent,
            amount: getAmountOrPercentage(input?.overtimeAllowanceAmount, input?.overtimeAllowancePercentage),
            type: "Overtime Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Telephone Allowance Component
        if (input?.selectedTelephoneAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedTelephoneAllowanceComponent,
            amount: getAmountOrPercentage(input?.telephoneAllowanceAmount, input?.telephoneAllowancePercentage),
            type: "Telephone Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Fixed Medical Allowance Component
        if (input?.selectedFixedMedicalAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedFixedMedicalAllowanceComponent,
            amount: getAmountOrPercentage(input?.fixedMedicalAllowanceAmount, input?.fixedMedicalAllowancePercentage),
            type: "Fixed Medical Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Project Allowance Component
        if (input?.selectedProjectAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedProjectAllowanceComponent,
            amount: getAmountOrPercentage(input?.projectAllowanceAmount, input?.projectAllowancePercentage),
            type: "Project Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Food Allowance Component
        if (input?.selectedFoodAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedFoodAllowanceComponent,
            amount: getAmountOrPercentage(input?.foodAllowanceAmount, input?.foodAllowancePercentage),
            type: "Food Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Holiday Allowance Component
        if (input?.selectedHolidayAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedHolidayAllowanceComponent,
            amount: getAmountOrPercentage(input?.holidayAllowanceAmount, input?.holidayAllowancePercentage),
            type: "Holiday Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Entertainment Allowance Component
        if (input?.selectedEntertainmentAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedEntertainmentAllowanceComponent,
            amount: getAmountOrPercentage(input?.entertainmentAllowanceAmount, input?.entertainmentAllowancePercentage),
            type: "Entertainment Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Food Coupon Component
        if (input?.selectedFoodCouponComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedFoodCouponComponent,
            amount: getAmountOrPercentage(input?.foodCouponAmount, input?.foodCouponPercentage),
            type: "Food Coupon"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Research Allowance Component
        if (input?.selectedResearchAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedResearchAllowanceComponent,
            amount: getAmountOrPercentage(input?.researchAllowanceAmount, input?.researchAllowancePercentage),
            type: "Research Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Books And Periodicals Allowance Component
        if (input?.selectedBooksAndPeriodicalsAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedBooksAndPeriodicalsAllowanceComponent,
            amount: getAmountOrPercentage(input?.booksAndPeriodicalsAllowanceAmount, input?.booksAndPeriodicalsAllowancePercentage),
            type: "Books And Periodicals Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Fuel Allowance Component
        if (input?.selectedFuelAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedFuelAllowanceComponent,
            amount: getAmountOrPercentage(input?.fuelAllowanceAmount, input?.fuelAllowancePercentage),
            type: "Fuel Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Driver Allowance Component
        if (input?.selectedDriverAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedDriverAllowanceComponent,
            amount: getAmountOrPercentage(input?.driverAllowanceAmount, input?.driverAllowancePercentage),
            type: "Driver Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Leave Travel Allowance Component
        if (input?.selectedLeaveTravelAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedLeaveTravelAllowanceComponent,
            amount: getAmountOrPercentage(input?.leaveTravelAllowanceAmount, input?.leaveTravelAllowancePercentage),
            type: "Leave Travel Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Vehicle Maintenance Allowance Component
        if (input?.selectedVehicleMaintenanceAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedVehicleMaintenanceAllowanceComponent,
            amount: getAmountOrPercentage(input?.vehicleMaintenanceAllowanceAmount, input?.vehicleMaintenanceAllowancePercentage),
            type: "Vehicle Maintenance Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Telephone And Internet Allowance Component
        if (input?.selectedTelephoneAndInternetAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedTelephoneAndInternetAllowanceComponent,
            amount: getAmountOrPercentage(input?.telephoneAndInternetAllowanceAmount, input?.telephoneAndInternetAllowancePercentage),
            type: "Telephone And Internet Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // Handle Shift Allowance Component
        if (input?.selectedShiftAllowanceComponent) {
          const bodyData = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedShiftAllowanceComponent,
            amount: getAmountOrPercentage(input?.shiftAllowanceAmount, input?.shiftAllowancePercentage),
            type: "Shift Allowance"
          };
          await SalaryDetailComponent.create(bodyData, { transaction });
        }

        // AFTER – strict check and always include '0'
        if (input?.customAllowances && Object.keys(input.customAllowances).length > 0) {
          for (const [componentUuid, amount] of Object.entries(input.customAllowances)) {
            // ✅ strict comparison allows '0'
            if (amount !== '' && amount !== undefined && amount !== null && !isNaN(amount)) {
              await SalaryDetailComponent.create({
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryDetailReviseUuid: salaryDetailReviseUuid,
                salaryComponentEarningUuid: componentUuid,
                amount: amount.toString(),
                type: 'Custom Allowance'
              }, { transaction });
            }
          }
        }

        // Handle Bonuses
        if (input?.bonuses && Object.keys(input.bonuses).length > 0) {
          for (const [componentUuid, bonus] of Object.entries(input.bonuses)) {
            if (bonus.amount !== '' && bonus.amount !== undefined && bonus.amount !== null && !isNaN(bonus.amount)) {
              const bodyData = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryDetailReviseUuid: salaryDetailReviseUuid,
                salaryComponentEarningUuid: componentUuid,
                amount: bonus.amount.toString(),
                type: "Bonus",
                payoutDate: bonus.payoutDate ? new Date(bonus.payoutDate) : null
              };
              await SalaryDetailComponent.create(bodyData, { transaction });
            }
          }
        }

        // Handle Commissions
        if (input?.commissions && Object.keys(input.commissions).length > 0) {
          for (const [componentUuid, commission] of Object.entries(input.commissions)) {
            if (commission.amount !== '' && commission.amount !== undefined && commission.amount !== null && !isNaN(commission.amount)) {
              const bodyData = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryDetailReviseUuid: salaryDetailReviseUuid,
                salaryComponentEarningUuid: componentUuid,
                amount: commission.amount.toString(),
                type: "Commission",
                payoutDate: commission.payoutDate ? new Date(commission.payoutDate) : null
              };
              await SalaryDetailComponent.create(bodyData, { transaction });
            }
          }
        }

        // Handle Gift Coupons
        if (input?.giftCoupons && Object.keys(input.giftCoupons).length > 0) {
          for (const [componentUuid, giftCoupon] of Object.entries(input.giftCoupons)) {
            if (giftCoupon.amount !== '' && giftCoupon.amount !== undefined && giftCoupon.amount !== null && !isNaN(giftCoupon.amount)) {
              const bodyData = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryDetailReviseUuid: salaryDetailReviseUuid,
                salaryComponentEarningUuid: componentUuid,
                amount: giftCoupon.amount.toString(),
                type: "Gift Coupon",
                payoutDate: giftCoupon.payoutDate ? new Date(giftCoupon.payoutDate) : null
              };
              await SalaryDetailComponent.create(bodyData, { transaction });
            }
          }
        }

        // Handle Reimbursements with FBP support
        if (input?.reimbursements && Object.keys(input.reimbursements).length > 0) {
          for (const [componentUuid, amount] of Object.entries(input.reimbursements)) {
            const salaryComponentReimbursement = await SalaryComponentReimbursement.findOne({
              where: {
                uuid: componentUuid,
                organizationUuid: organizationsUuid
              },
              transaction
            });

            if (salaryComponentReimbursement) {
              const isFBP = salaryComponentReimbursement.includeFlexibleBenefit === true;
              const isSelected = input?.fbpSelections?.[componentUuid] === true;
              const shouldProcess = isFBP ? isSelected : true;

              if (shouldProcess && amount && !isNaN(amount) && parseFloat(amount) >= 0) {
                const bodyData = {
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryDetailReviseUuid: salaryDetailReviseUuid,
                  salaryComponentReimbursementUuid: componentUuid,
                  amount: amount.toString(),
                  type: "Reimbursements",
                  isChecked: isFBP ? isSelected : null
                };
                await SalaryDetailComponent.create(bodyData, { transaction });
              }
            }
          }
        }

        await transaction.commit();
        return existingRevision ? "Success Update Salary Revision" : "Success Create Salary Revision";
      } else {
        const checking = await Employee.findOne({ 
            where: { 
                uuid: uuid, 
                organizationUuid: organizationsUuid 
            }, 
            transaction 
        });
        
        if (!checking) {
            throw new Throw()
                .customCode(404)
                .customMessage("Employee not found")
                .build()
        }

        const body = {
            ...input,
            organizationUuid: organizationsUuid,
            employeeUuid: uuid
        };

        let existingSalary = await SalaryDetail.findOne({
            where: {
                employeeUuid: uuid,
                organizationUuid: organizationsUuid
            },
            transaction
        });

        if (existingSalary) {
            existingSalary = await existingSalary.update(body, { transaction });
        } else {
            existingSalary = await SalaryDetail.create(body, { transaction });
        }

        const salaryDetailUuid = existingSalary.uuid;
        const getAmountOrPercentage = (amount, percentage) => {
          if (amount !== null && amount !== undefined && amount !== '') {
            return amount.toString();
          }
          if (percentage !== null && percentage !== undefined && percentage !== '') {
            return percentage.toString();
          }
          return '0';
        };

        // Handle Basic Component
        if (input?.selectedBasicComponent) {
            const existingSalaryDetailComponentBasic = await SalaryDetailComponent.findOne({
                where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    type: "Basic"
                },
                transaction
            });

            const bodySalaryDetailComponentBasic = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: input?.selectedBasicComponent,
                amount: getAmountOrPercentage(input?.basicAmount, input?.basicPercentage),
                type: "Basic"
            }
            
            if (existingSalaryDetailComponentBasic) {
                await existingSalaryDetailComponentBasic.update(bodySalaryDetailComponentBasic, { transaction });
            } else {
                await SalaryDetailComponent.create(bodySalaryDetailComponentBasic, { transaction });
            }
        }

        // Handle House Rent Allowance Component
        if (input?.selectedHouseRentAllowanceComponent) {
            const existingSalaryDetailComponentHRA = await SalaryDetailComponent.findOne({
                where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentEarningUuid: input?.selectedHouseRentAllowanceComponent,
                    type: "House Rent Allowance"
                },
                transaction
            });

            const bodySalaryDetailComponentHRA = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: input?.selectedHouseRentAllowanceComponent,
                amount: getAmountOrPercentage(input?.hraAmount, input?.hraPercentage),
                type: "House Rent Allowance"
            }

            if (existingSalaryDetailComponentHRA) {
                await existingSalaryDetailComponentHRA.update(bodySalaryDetailComponentHRA, { transaction });
            } else {
                await SalaryDetailComponent.create(bodySalaryDetailComponentHRA, { transaction });
            }
        }
        
        // Handle Dearness Allowance Component
        if (input?.selectedDearnessAllowanceComponent) {
            const existingSalaryDetailComponentDA = await SalaryDetailComponent.findOne({
                where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentEarningUuid: input?.selectedDearnessAllowanceComponent,
                    type: "Dearness Allowance"
                },
                transaction
            });

            const bodySalaryDetailComponentDA = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: input?.selectedDearnessAllowanceComponent,
                amount: getAmountOrPercentage(input?.dearnessAllowanceAmount, input?.dearnessAllowancePercentage),
                type: "Dearness Allowance"
            }

            if (existingSalaryDetailComponentDA) {
                await existingSalaryDetailComponentDA.update(bodySalaryDetailComponentDA, { transaction });
            } else {
                await SalaryDetailComponent.create(bodySalaryDetailComponentDA, { transaction });
            }
        }

        // Handle Conveyance Allowance Component
        if (input?.selectedConveyanceAllowanceComponent) {
            const existingSalaryDetailComponentCA = await SalaryDetailComponent.findOne({
                where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentEarningUuid: input?.selectedConveyanceAllowanceComponent,
                    type: "Conveyance Allowance"
                },
                transaction
            });

            const bodySalaryDetailComponentCA = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: input?.selectedConveyanceAllowanceComponent,
                amount: getAmountOrPercentage(input?.conveyanceAllowanceAmount, input?.conveyanceAllowancePercentage),
                type: "Conveyance Allowance"
            }

            if (existingSalaryDetailComponentCA) {
                await existingSalaryDetailComponentCA.update(bodySalaryDetailComponentCA, { transaction });
            } else {
                await SalaryDetailComponent.create(bodySalaryDetailComponentCA, { transaction });
            }
        }

        // Handle Children Education Allowance Component
        if (input?.selectedChildrenEducationAllowanceComponent) {
            const existingSalaryDetailComponentCEA = await SalaryDetailComponent.findOne({
                where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentEarningUuid: input?.selectedChildrenEducationAllowanceComponent,
                    type: "Children Education Allowance"
                },
                transaction
            });

            const bodySalaryDetailComponentCEA = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: input?.selectedChildrenEducationAllowanceComponent,
                amount: getAmountOrPercentage(input?.childrenEducationAllowanceAmount, input?.childrenEducationAllowancePercentage),
                type: "Children Education Allowance"
            }

            if (existingSalaryDetailComponentCEA) {
                await existingSalaryDetailComponentCEA.update(bodySalaryDetailComponentCEA, { transaction });
            } else {
                await SalaryDetailComponent.create(bodySalaryDetailComponentCEA, { transaction });
            }
        }

        // Handle Hostel Expenditure Allowance Component
        if (input?.selectedHostelExpenditureAllowanceComponent) {
            const existingSalaryDetailComponentHEA = await SalaryDetailComponent.findOne({
                where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentEarningUuid: input?.selectedHostelExpenditureAllowanceComponent,
                    type: "Hostel Expenditure Allowance"
                },
                transaction
            });

            const bodySalaryDetailComponentHEA = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: input?.selectedHostelExpenditureAllowanceComponent,
                amount: getAmountOrPercentage(input?.hostelExpenditureAllowanceAmount, input?.hostelExpenditureAllowancePercentage),
                type: "Hostel Expenditure Allowance"
            }

            if (existingSalaryDetailComponentHEA) {
                await existingSalaryDetailComponentHEA.update(bodySalaryDetailComponentHEA, { transaction });
            } else {
                await SalaryDetailComponent.create(bodySalaryDetailComponentHEA, { transaction });
            }
        }

        // Handle Transport Allowance Component
        if (input?.selectedTransportAllowanceComponent) {
            const existingSalaryDetailComponentTA = await SalaryDetailComponent.findOne({
                where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentEarningUuid: input?.selectedTransportAllowanceComponent,
                    type: "Transport Allowance"
                },
                transaction
            });

            const bodySalaryDetailComponentTA = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: input?.selectedTransportAllowanceComponent,
                amount: getAmountOrPercentage(input?.transportAllowanceAmount, input?.transportAllowancePercentage),
                type: "Transport Allowance"
            }

            if (existingSalaryDetailComponentTA) {
                await existingSalaryDetailComponentTA.update(bodySalaryDetailComponentTA, { transaction });
            } else {
                await SalaryDetailComponent.create(bodySalaryDetailComponentTA, { transaction });
            }
        }

        // Handle Helper Allowance Component
        if (input?.selectedHelperAllowanceComponent) {
            const existingSalaryDetailComponentHA = await SalaryDetailComponent.findOne({
                where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentEarningUuid: input?.selectedHelperAllowanceComponent,
                    type: "Helper Allowance"
                },
                transaction
            });

            const bodySalaryDetailComponentHA = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: input?.selectedHelperAllowanceComponent,
                amount: getAmountOrPercentage(input?.helperAllowanceAmount, input?.helperAllowancePercentage),
                type: "Helper Allowance"
            }

            if (existingSalaryDetailComponentHA) {
                await existingSalaryDetailComponentHA.update(bodySalaryDetailComponentHA, { transaction });
            } else {
                await SalaryDetailComponent.create(bodySalaryDetailComponentHA, { transaction });
            }
        }

        // Handle Travelling Allowance Component
        if (input?.selectedTravellingAllowanceComponent) {
          const existingSalaryDetailComponentTRA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedTravellingAllowanceComponent,
              type: "Travelling Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentTRA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedTravellingAllowanceComponent,
            amount: getAmountOrPercentage(input?.travellingAllowanceAmount, input?.travellingAllowancePercentage),
            type: "Travelling Allowance"
          }

          if (existingSalaryDetailComponentTRA) {
            await existingSalaryDetailComponentTRA.update(bodySalaryDetailComponentTRA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentTRA, { transaction });
          }
        }

        // Handle Uniform Allowance Component
        if (input?.selectedUniformAllowanceComponent) {
          const existingSalaryDetailComponentUFA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedUniformAllowanceComponent,
              type: "Uniform Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentUFA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedUniformAllowanceComponent,
            amount: getAmountOrPercentage(input?.uniformAllowanceAmount, input?.uniformAllowancePercentage),
            type: "Uniform Allowance"
          }

          if (existingSalaryDetailComponentUFA) {
            await existingSalaryDetailComponentUFA.update(bodySalaryDetailComponentUFA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentUFA, { transaction });
          }
        }

        // Handle Daily Allowance Component
        if (input?.selectedDailyAllowanceComponent) {
          const existingSalaryDetailComponentDLA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedDailyAllowanceComponent,
              type: "Daily Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentDLA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedDailyAllowanceComponent,
            amount: getAmountOrPercentage(input?.dailyAllowanceAmount, input?.dailyAllowancePercentage),
            type: "Daily Allowance"
          }

          if (existingSalaryDetailComponentDLA) {
            await existingSalaryDetailComponentDLA.update(bodySalaryDetailComponentDLA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentDLA, { transaction });
          }
        }

        // Handle City Compensatory Allowance Component
        if (input?.selectedCityCompensatoryAllowanceComponent) {
          const existingSalaryDetailComponentCCA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedCityCompensatoryAllowanceComponent,
              type: "City Compensatory Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentCCA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedCityCompensatoryAllowanceComponent,
            amount: getAmountOrPercentage(input?.cityCompensatoryAllowanceAmount, input?.cityCompensatoryAllowancePercentage),
            type: "City Compensatory Allowance"
          }

          if (existingSalaryDetailComponentCCA) {
            await existingSalaryDetailComponentCCA.update(bodySalaryDetailComponentCCA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentCCA, { transaction });
          }
        }

        // Handle Overtime Allowance Component
        if (input?.selectedOvertimeAllowanceComponent) {
          const existingSalaryDetailComponentOA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedOvertimeAllowanceComponent,
              type: "Overtime Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentOA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedOvertimeAllowanceComponent,
            amount: getAmountOrPercentage(input?.overtimeAllowanceAmount, input?.overtimeAllowancePercentage),
            type: "Overtime Allowance"
          }

          if (existingSalaryDetailComponentOA) {
            await existingSalaryDetailComponentOA.update(bodySalaryDetailComponentOA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentOA, { transaction });
          }
        }

        // Handle Telephone Allowance Component
        if (input?.selectedTelephoneAllowanceComponent) {
          const existingSalaryDetailComponentTLA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedTelephoneAllowanceComponent,
              type: "Telephone Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentTLA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedTelephoneAllowanceComponent,
            amount: getAmountOrPercentage(input?.telephoneAllowanceAmount, input?.telephoneAllowancePercentage),
            type: "Telephone Allowance"
          }

          if (existingSalaryDetailComponentTLA) {
            await existingSalaryDetailComponentTLA.update(bodySalaryDetailComponentTLA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentTLA, { transaction });
          }
        }

        // Handle Fixed Medical Allowance Component
        if (input?.selectedFixedMedicalAllowanceComponent) {
          const existingSalaryDetailComponentFMA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedFixedMedicalAllowanceComponent,
              type: "Fixed Medical Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentFMA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedFixedMedicalAllowanceComponent,
            amount: getAmountOrPercentage(input?.fixedMedicalAllowanceAmount, input?.fixedMedicalAllowancePercentage),
            type: "Fixed Medical Allowance"
          }

          if (existingSalaryDetailComponentFMA) {
            await existingSalaryDetailComponentFMA.update(bodySalaryDetailComponentFMA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentFMA, { transaction });
          }
        }

        // Handle Project Allowance Component
        if (input?.selectedProjectAllowanceComponent) {
          const existingSalaryDetailComponentPJA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedProjectAllowanceComponent,
              type: "Project Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentPJA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedProjectAllowanceComponent,
            amount: getAmountOrPercentage(input?.projectAllowanceAmount, input?.projectAllowancePercentage),
            type: "Project Allowance"
          }

          if (existingSalaryDetailComponentPJA) {
            await existingSalaryDetailComponentPJA.update(bodySalaryDetailComponentPJA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentPJA, { transaction });
          }
        }

        // Handle Food Allowance Component
        if (input?.selectedFoodAllowanceComponent) {
          const existingSalaryDetailComponentFA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedFoodAllowanceComponent,
              type: "Food Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentFA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedFoodAllowanceComponent,
            amount: getAmountOrPercentage(input?.foodAllowanceAmount, input?.foodAllowancePercentage),
            type: "Food Allowance"
          }

          if (existingSalaryDetailComponentFA) {
            await existingSalaryDetailComponentFA.update(bodySalaryDetailComponentFA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentFA, { transaction });
          }
        }

        // Handle Holiday Allowance Component
        if (input?.selectedHolidayAllowanceComponent) {
          const existingSalaryDetailComponentHOA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedHolidayAllowanceComponent,
              type: "Holiday Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentHOA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedHolidayAllowanceComponent,
            amount: getAmountOrPercentage(input?.holidayAllowanceAmount, input?.holidayAllowancePercentage),
            type: "Holiday Allowance"
          }

          if (existingSalaryDetailComponentHOA) {
            await existingSalaryDetailComponentHOA.update(bodySalaryDetailComponentHOA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentHOA, { transaction });
          }
        }

        // Handle Entertainment Allowance Component
        if (input?.selectedEntertainmentAllowanceComponent) {
          const existingSalaryDetailComponentEA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedEntertainmentAllowanceComponent,
              type: "Entertainment Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentEA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedEntertainmentAllowanceComponent,
            amount: getAmountOrPercentage(input?.entertainmentAllowanceAmount, input?.entertainmentAllowancePercentage),
            type: "Entertainment Allowance"
          }

          if (existingSalaryDetailComponentEA) {
            await existingSalaryDetailComponentEA.update(bodySalaryDetailComponentEA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentEA, { transaction });
          }
        }

        // Handle Food Coupon Component
        if (input?.selectedFoodCouponComponent) {
          const existingSalaryDetailComponentFC = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedFoodCouponComponent,
              type: "Food Coupon"
            },
            transaction
          });

          const bodySalaryDetailComponentFC = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedFoodCouponComponent,
            amount: getAmountOrPercentage(input?.foodCouponAmount, input?.foodCouponPercentage),
            type: "Food Coupon"
          }

          if (existingSalaryDetailComponentFC) {
            await existingSalaryDetailComponentFC.update(bodySalaryDetailComponentFC, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentFC, { transaction });
          }
        }

        // Handle Research Allowance Component
        if (input?.selectedResearchAllowanceComponent) {
          const existingSalaryDetailComponentRA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedResearchAllowanceComponent,
              type: "Research Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentRA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedResearchAllowanceComponent,
            amount: getAmountOrPercentage(input?.researchAllowanceAmount, input?.researchAllowancePercentage),
            type: "Research Allowance"
          }

          if (existingSalaryDetailComponentRA) {
            await existingSalaryDetailComponentRA.update(bodySalaryDetailComponentRA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentRA, { transaction });
          }
        }

        // Handle Books And Periodicals Allowance Component
        if (input?.selectedBooksAndPeriodicalsAllowanceComponent) {
          const existingSalaryDetailComponentBPA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedBooksAndPeriodicalsAllowanceComponent,
              type: "Books And Periodicals Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentBPA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedBooksAndPeriodicalsAllowanceComponent,
            amount: getAmountOrPercentage(input?.booksAndPeriodicalsAllowanceAmount, input?.booksAndPeriodicalsAllowancePercentage),
            type: "Books And Periodicals Allowance"
          }

          if (existingSalaryDetailComponentBPA) {
            await existingSalaryDetailComponentBPA.update(bodySalaryDetailComponentBPA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentBPA, { transaction });
          }
        }

        // Handle Fuel Allowance Component
        if (input?.selectedFuelAllowanceComponent) {
          const existingSalaryDetailComponentFUA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedFuelAllowanceComponent,
              type: "Fuel Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentFUA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedFuelAllowanceComponent,
            amount: getAmountOrPercentage(input?.fuelAllowanceAmount, input?.fuelAllowancePercentage),
            type: "Fuel Allowance"
          }

          if (existingSalaryDetailComponentFUA) {
            await existingSalaryDetailComponentFUA.update(bodySalaryDetailComponentFUA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentFUA, { transaction });
          }
        }

        // Handle Driver Allowance Component
        if (input?.selectedDriverAllowanceComponent) {
          const existingSalaryDetailComponentDRA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedDriverAllowanceComponent,
              type: "Driver Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentDRA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedDriverAllowanceComponent,
            amount: getAmountOrPercentage(input?.driverAllowanceAmount, input?.driverAllowancePercentage),
            type: "Driver Allowance"
          }

          if (existingSalaryDetailComponentDRA) {
            await existingSalaryDetailComponentDRA.update(bodySalaryDetailComponentDRA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentDRA, { transaction });
          }
        }

        // Handle Leave Travel Allowance Component
        if (input?.selectedLeaveTravelAllowanceComponent) {
          const existingSalaryDetailComponentLRTA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedLeaveTravelAllowanceComponent,
              type: "Leave Travel Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentLRTA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedLeaveTravelAllowanceComponent,
            amount: getAmountOrPercentage(input?.leaveTravelAllowanceAmount, input?.leaveTravelAllowancePercentage),
            type: "Leave Travel Allowance"
          }

          if (existingSalaryDetailComponentLRTA) {
            await existingSalaryDetailComponentLRTA.update(bodySalaryDetailComponentLRTA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentLRTA, { transaction });
          }
        }

        // Handle Vehicle Maintenance Allowance Component
        if (input?.selectedVehicleMaintenanceAllowanceComponent) {
          const existingSalaryDetailComponentVMA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedVehicleMaintenanceAllowanceComponent,
              type: "Vehicle Maintenance Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentVMA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedVehicleMaintenanceAllowanceComponent,
            amount: getAmountOrPercentage(input?.vehicleMaintenanceAllowanceAmount, input?.vehicleMaintenanceAllowancePercentage),
            type: "Vehicle Maintenance Allowance"
          }

          if (existingSalaryDetailComponentVMA) {
            await existingSalaryDetailComponentVMA.update(bodySalaryDetailComponentVMA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentVMA, { transaction });
          }
        }

        // Handle Telephone And Internet Allowance Component
        if (input?.selectedTelephoneAndInternetAllowanceComponent) {
          const existingSalaryDetailComponentTIA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedTelephoneAndInternetAllowanceComponent,
              type: "Telephone And Internet Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentTIA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedTelephoneAndInternetAllowanceComponent,
            amount: getAmountOrPercentage(input?.telephoneAndInternetAllowanceAmount, input?.telephoneAndInternetAllowancePercentage),
            type: "Telephone And Internet Allowance"
          }

          if (existingSalaryDetailComponentTIA) {
            await existingSalaryDetailComponentTIA.update(bodySalaryDetailComponentTIA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentTIA, { transaction });
          }
        }

        // Handle Shift Allowance Component
        if (input?.selectedShiftAllowanceComponent) {
          const existingSalaryDetailComponentSA = await SalaryDetailComponent.findOne({
            where: {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedShiftAllowanceComponent,
              type: "Shift Allowance"
            },
            transaction
          });

          const bodySalaryDetailComponentSA = {
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedShiftAllowanceComponent,
            amount: getAmountOrPercentage(input?.shiftAllowanceAmount, input?.shiftAllowancePercentage),
            type: "Shift Allowance"
          }

          if (existingSalaryDetailComponentSA) {
            await existingSalaryDetailComponentSA.update(bodySalaryDetailComponentSA, { transaction });
          } else {
            await SalaryDetailComponent.create(bodySalaryDetailComponentSA, { transaction });
          }
        }

        // Handle Custom Allowances
        if (input?.customAllowances && Object.keys(input.customAllowances).length > 0) {
          for (const [componentUuid, amount] of Object.entries(input.customAllowances)) {
            if (amount !== '' && amount !== undefined && amount !== null && !isNaN(amount)) {
              const existingCustom = await SalaryDetailComponent.findOne({
                where: {
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryComponentEarningUuid: componentUuid,
                  type: "Custom Allowance"
                },
                transaction
              });

              const bodyData = {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: componentUuid,
                amount: amount.toString(),
                type: "Custom Allowance"
              };

              if (existingCustom) {
                await existingCustom.update(bodyData, { transaction });
              } else {
                await SalaryDetailComponent.create(bodyData, { transaction });
              }
            }
          }
        }

        // Handle Bonuses
        if (input?.bonuses && Object.keys(input.bonuses).length > 0) {
          for (const [componentUuid, bonus] of Object.entries(input.bonuses)) {
            const existingBonus = await SalaryDetailComponent.findOne({
              where: {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: componentUuid,
                type: "Bonus"
              },
              transaction
            });
          
            if (bonus.amount === '' || bonus.amount === undefined || bonus.amount === null || isNaN(bonus.amount)) {
              if (existingBonus) {
                await existingBonus.destroy({ transaction });
              }
              continue;
            }
          
            const bodyData = {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: componentUuid,
              amount: bonus.amount.toString(),
              type: "Bonus",
              payoutDate: bonus.payoutDate ? new Date(bonus.payoutDate) : null
            };

            if (existingBonus) {
              await existingBonus.update(bodyData, { transaction });
            } else {
              await SalaryDetailComponent.create(bodyData, { transaction });
            }
          }
        }

        // Handle Commissions
        if (input?.commissions && Object.keys(input.commissions).length > 0) {
          for (const [componentUuid, commission] of Object.entries(input.commissions)) {
            const existingCommission = await SalaryDetailComponent.findOne({
              where: {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: componentUuid,
                type: "Commission"
              },
              transaction
            });

            if (commission.amount === '' || commission.amount === undefined || commission.amount === null || isNaN(commission.amount)) {
              if (existingCommission) {
                await existingCommission.destroy({ transaction });
              }
              continue;
            }

            const bodyData = {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: componentUuid,
              amount: commission.amount.toString(),
              type: "Commission",
              payoutDate: commission.payoutDate ? new Date(commission.payoutDate) : null
            };

            if (existingCommission) {
              await existingCommission.update(bodyData, { transaction });
            } else {
              await SalaryDetailComponent.create(bodyData, { transaction });
            }
          }
        }

        // Handle Gift Coupons
        if (input?.giftCoupons && Object.keys(input.giftCoupons).length > 0) {
          for (const [componentUuid, giftCoupon] of Object.entries(input.giftCoupons)) {
            const existingGiftCoupon = await SalaryDetailComponent.findOne({
              where: {
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentEarningUuid: componentUuid,
                type: "Gift Coupon"
              },
              transaction
            });

            if (giftCoupon.amount === '' || giftCoupon.amount === undefined || giftCoupon.amount === null || isNaN(giftCoupon.amount)) {
              if (existingGiftCoupon) {
                await existingGiftCoupon.destroy({ transaction });
              }
              continue;
            }

            const bodyData = {
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: componentUuid,
              amount: giftCoupon.amount.toString(),
              type: "Gift Coupon",
              payoutDate: giftCoupon.payoutDate ? new Date(giftCoupon.payoutDate) : null
            };

            if (existingGiftCoupon) {
              await existingGiftCoupon.update(bodyData, { transaction });
            } else {
              await SalaryDetailComponent.create(bodyData, { transaction });
            }
          }
        }

        // Enhanced Reimbursements handling with FBP support
        if (input?.reimbursements && Object.keys(input.reimbursements).length > 0) {
          for (const [componentUuid, amount] of Object.entries(input.reimbursements)) {
            // Check if this component exists and is FBP
            const salaryComponentReimbursement = await SalaryComponentReimbursement.findOne({
              where: {
                uuid: componentUuid,
                organizationUuid: organizationsUuid
              },
              transaction
            });

            if (salaryComponentReimbursement) {
              const isFBP = salaryComponentReimbursement.includeFlexibleBenefit === true;
              const isSelected = input?.fbpSelections?.[componentUuid] === true;

              // For FBP components, only process if selected
              // For regular components, always process
              const shouldProcess = isFBP ? isSelected : true;

              if (shouldProcess && amount && !isNaN(amount) && parseFloat(amount) >= 0) {
                // Handle SalaryDetailComponent with isChecked for FBP
                const existingReimbursement = await SalaryDetailComponent.findOne({
                  where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentReimbursementUuid: componentUuid,
                    type: "Reimbursements"
                  },
                  transaction
                });

                const bodyData = {
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryComponentReimbursementUuid: componentUuid,
                  amount: amount.toString(),
                  salaryDetailReviseUuid: null,
                  type: "Reimbursements",
                  isChecked: isFBP ? isSelected : null // Set isChecked for FBP components
                };

                if (existingReimbursement) {
                  await existingReimbursement.update(bodyData, { transaction });
                } else {
                  await SalaryDetailComponent.create(bodyData, { transaction });
                }
              } else if (isFBP && !isSelected) {
                const existingComponent = await SalaryDetailComponent.findOne({
                  where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentReimbursementUuid: componentUuid,
                    type: "Reimbursements"
                  },
                  transaction
                });

                if (existingComponent) {
                  const [results] = await sequelize.query(
                    `SELECT COUNT(*) as count FROM "ReimbursementEmployeePortalBills" 
                    WHERE "salaryDetailComponentUuid" = :componentUuid`,
                    {
                      replacements: { componentUuid: existingComponent.uuid },
                      type: sequelize.QueryTypes.SELECT,
                      transaction
                    }
                  );

                  if (results.count > 0) {
                    await existingComponent.update({ 
                      isChecked: false,
                      amount: '0' 
                    }, { transaction });
                  } else {
                    await existingComponent.destroy({ transaction });
                  }
                }
              }
            }
          }
        }
        if (input?.fbpSelections && Object.keys(input.fbpSelections).length > 0) {
          for (const [componentUuid, isSelected] of Object.entries(input.fbpSelections)) {
            // Only handle unchecked components that are not in reimbursements
            if (!isSelected && !input.reimbursements?.[componentUuid]) {
              const salaryComponentReimbursement = await SalaryComponentReimbursement.findOne({
                where: {
                  uuid: componentUuid,
                  organizationUuid: organizationsUuid,
                  includeFlexibleBenefit: true
                },
                transaction
              });

              if (salaryComponentReimbursement) {
                const existingComponent = await SalaryDetailComponent.findOne({
                  where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentReimbursementUuid: componentUuid,
                    type: "Reimbursements"
                  },
                  transaction
                });

                if (existingComponent) {
                  const [results] = await sequelize.query(
                    `SELECT COUNT(*) as count FROM "ReimbursementEmployeePortalBills" 
                    WHERE "salaryDetailComponentUuid" = :componentUuid`,
                    {
                      replacements: { componentUuid: existingComponent.uuid },
                      type: sequelize.QueryTypes.SELECT,
                      transaction
                    }
                  );

                  if (results.count > 0) {
                    await existingComponent.update({ 
                      isChecked: false,
                      amount: '0' 
                    }, { transaction });
                  } else {
                    await existingComponent.destroy({ transaction });
                  }
                }
              }
            }
          }
        }

        if (checking) {
          checking.stepComplated = updateStepCompletion(
            checking.stepComplated, 
            2
          );
          await checking.save({ transaction });
        }

        await transaction.commit();
        return "Success Update Employee Salary Detail";
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async createAttendanceEmployee(input, organizationUuid, uuid, type) {
    const transaction = await sequelize.transaction();
    try {
      if (type === "check-in") {
        await AttendanceEmployee.create(
          {
            checkIn: input?.checkIn,
            checkOut: null,
            organizationUuid,
            employeeUuid: uuid,
          },
          { transaction }
        );
      } else if (type === "check-out") {
        const findAttendance = await AttendanceEmployee.findOne({
          where: {
            checkIn: input?.checkIn,
            organizationUuid,
            employeeUuid: uuid,
          },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!findAttendance) {
          throw new Error("Attendance not found for check-out");
        }

        await findAttendance.update(
          { checkOut: input?.checkOut },
          { transaction }
        );
      } else if (type === "break-check-in") {
        await BreakEmployee.create(
          {
            checkIn: input?.checkIn,
            checkOut: null,
            organizationUuid,
            employeeUuid: uuid,
          },
          { transaction }
        );
      } else if (type === "break-check-out") {
        const findAttendance = await BreakEmployee.findOne({
          where: {
            checkIn: input?.checkIn,
            organizationUuid,
            employeeUuid: uuid,
          },
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!findAttendance) {
          throw new Error("Attendance not found for check-out");
        }

        await findAttendance.update(
          { checkOut: input?.checkOut },
          { transaction }
        );
      }

      await transaction.commit();
      return "Success Create Attendance Employee";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async modifyShiftEmployee(input, organizationUuid, uuid, type, shiftEmployeeUuid = null) {
    const transaction = await sequelize.transaction();
    try {
      const { shiftUuid, fromDate, toDate, reason } = input;
      if(type == "shift") {
        const newFromDate = new Date(fromDate);
        const newToDate = new Date(toDate);
        const overlaps = await ShiftEmployee.findAll({
          where: {
            organizationUuid,
            employeeUuid: uuid,
            [Op.or]: [
              { 
                fromDate: { [Op.lte]: newFromDate },
                toDate: { [Op.gte]: newFromDate }
              },
              { 
                fromDate: { [Op.lte]: newToDate },
                toDate: { [Op.gte]: newToDate }
              },
              {
                fromDate: { [Op.gte]: newFromDate },
                toDate: { [Op.lte]: newToDate }
              },
              {
                fromDate: { [Op.lte]: newFromDate },
                toDate: { [Op.gte]: newToDate }
              }
            ]
          },
          transaction,
          order: [['fromDate', 'ASC']]
        });

        for (const existingShift of overlaps) {
          const existingFromDate = new Date(existingShift.fromDate);
          const existingToDate = new Date(existingShift.toDate);
          if (existingFromDate < newFromDate && existingToDate >= newFromDate && existingToDate <= newToDate) {
            const newEndDate = new Date(newFromDate);
            newEndDate.setDate(newEndDate.getDate() - 1);
            await existingShift.update({
              toDate: newEndDate
            }, { transaction });
          }
          else if (existingFromDate >= newFromDate && existingFromDate <= newToDate && existingToDate > newToDate) {
            const newStartDate = new Date(newToDate);
            newStartDate.setDate(newStartDate.getDate() + 1);
            await existingShift.update({
              fromDate: newStartDate
            }, { transaction });
          }
          else if (existingFromDate < newFromDate && existingToDate > newToDate) {
            const firstPartEndDate = new Date(newFromDate);
            firstPartEndDate.setDate(firstPartEndDate.getDate() - 1);
            await existingShift.update({
              toDate: firstPartEndDate
            }, { transaction });
            const secondPartStartDate = new Date(newToDate);
            secondPartStartDate.setDate(secondPartStartDate.getDate() + 1);
            await ShiftEmployee.create({
              shiftUuid: existingShift.shiftUuid,
              fromDate: secondPartStartDate,
              toDate: existingToDate,
              reason: existingShift.reason,
              organizationUuid,
              employeeUuid: uuid
            }, { transaction });
          }
          else if (existingFromDate >= newFromDate && existingToDate <= newToDate) {
            await existingShift.destroy({ transaction });
          }
          else if (existingFromDate.getTime() === newFromDate.getTime() && existingToDate.getTime() === newToDate.getTime()) {
            await existingShift.destroy({ transaction });
          }
        }

        await ShiftEmployee.create({
          shiftUuid,
          fromDate: newFromDate,
          toDate: newToDate,
          reason,
          organizationUuid,
          employeeUuid: uuid
        }, { transaction });

        await transaction.commit();
        return "Success Create Shift Employee";
      } else {
        const existingShiftEmployee = await ShiftEmployee.findByPk(uuid, { transaction });
        if (!existingShiftEmployee) {
          throw new Throw()
            .customCode(404)
            .customMessage("Shift Employee not found")
            .build()
        }
        const newFromDate = new Date(fromDate);
        const newToDate = new Date(toDate);
        const oldFromDate = new Date(existingShiftEmployee.fromDate);
        const oldToDate = new Date(existingShiftEmployee.toDate);
        const overlaps = await ShiftEmployee.findAll({
          where: {
            organizationUuid,
            employeeUuid: uuid,
            uuid: { [Op.ne]: shiftEmployeeUuid },
            [Op.or]: [
              { 
                fromDate: { [Op.lte]: newFromDate },
                toDate: { [Op.gte]: newFromDate }
              },
              { 
                fromDate: { [Op.lte]: newToDate },
                toDate: { [Op.gte]: newToDate }
              },
              {
                fromDate: { [Op.gte]: newFromDate },
                toDate: { [Op.lte]: newToDate }
              },
              {
                fromDate: { [Op.lte]: newFromDate },
                toDate: { [Op.gte]: newToDate }
              }
            ]
          },
          transaction,
          order: [['fromDate', 'ASC']]
        });
        
        for (const overlap of overlaps) {
          const overlapFromDate = new Date(overlap.fromDate);
          const overlapToDate = new Date(overlap.toDate);  
          if (overlapFromDate < newFromDate && overlapToDate >= newFromDate && overlapToDate <= newToDate) {
            const newEndDate = new Date(newFromDate);
            newEndDate.setDate(newEndDate.getDate() - 1);
            await overlap.update({
              toDate: newEndDate
            }, { transaction });
          }
          else if (overlapFromDate >= newFromDate && overlapFromDate <= newToDate && overlapToDate > newToDate) {
            const newStartDate = new Date(newToDate);
            newStartDate.setDate(newStartDate.getDate() + 1);
            await overlap.update({
              fromDate: newStartDate
            }, { transaction });
          }
          else if (overlapFromDate < newFromDate && overlapToDate > newToDate) {
            const firstPartEndDate = new Date(newFromDate);
            firstPartEndDate.setDate(firstPartEndDate.getDate() - 1);
            await overlap.update({
              toDate: firstPartEndDate
            }, { transaction });
            
            const secondPartStartDate = new Date(newToDate);
            secondPartStartDate.setDate(secondPartStartDate.getDate() + 1);
            await ShiftEmployee.create({
              shiftUuid: overlap.shiftUuid,
              fromDate: secondPartStartDate,
              toDate: overlapToDate,
              reason: overlap.reason,
              organizationUuid,
              employeeUuid: uuid
            }, { transaction });
          }
          else if (overlapFromDate >= newFromDate && overlapToDate <= newToDate) {
            await overlap.destroy({ transaction });
          }
          else if (overlapFromDate.getTime() === newFromDate.getTime() && overlapToDate.getTime() === newToDate.getTime()) {
            await overlap.destroy({ transaction });
          }
        }

        await existingShiftEmployee.update({
          shiftUuid,
          fromDate: newFromDate,
          toDate: newToDate,
          reason
        }, { transaction });

        await transaction.commit();
        return "Success Update Shift Employee";
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getAttendanceBreakEmployee(organizationUuid, uuid, type) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "attendance"){
        const startOfDay = dayjs().startOf('day').toDate();
        const endOfDay = dayjs().endOf('day').toDate();
        const todayAttendances = await AttendanceEmployee.findAll({
          where: {
            organizationUuid,
            employeeUuid: uuid,
            createdAt: {
              [Op.between]: [startOfDay, endOfDay]
            }
          },
          order: [["createdAt", "ASC"]],
          transaction,
        });

        await transaction.commit();
        return todayAttendances;
      } else if(type === "break"){
        const startOfDay = dayjs().startOf('day').toDate();
        const endOfDay = dayjs().endOf('day').toDate();
        
        const todayBreaks = await BreakEmployee.findAll({
          where: {
            organizationUuid,
            employeeUuid: uuid,
            createdAt: {
              [Op.between]: [startOfDay, endOfDay]
            }
          },
          order: [["createdAt", "ASC"]],
          transaction,
        });

        await transaction.commit();
        return todayBreaks;
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getShiftEmployee(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const employee = await Employee.findOne({
        where: { uuid, organizationUuid },
        include: [
          {
            model: Departement,
            attributes: ["uuid", "name"]
          },
          {
            model: Organizations,
            as: "organizationDetail",
            attributes: ["countryId", "cityId"]
          }
        ],
        transaction
      });

      if (!employee) {
        await transaction.rollback();
        return null;
      }

      const eligibilityCriteria = await EligibilityCriteriaShift.findAll({
        where: {
          [Op.or]: [
            { departmentUuid: employee.departementUuid },
            { cityId: employee?.organizationDetail?.cityId }
          ]
        },
        attributes: ['uuid', 'shiftUuid', 'departmentUuid', 'cityId', 'field'],
        transaction
      });

      const shiftUuids = eligibilityCriteria.map(ec => ec.shiftUuid).filter(Boolean);
      if (shiftUuids.length === 0) {
        employee.dataValues.availableShifts = [];
        await transaction.commit();
        return employee;
      }

      const shifts = await Shift.findAll({
        where: {
          uuid: { [Op.in]: shiftUuids }
        },
        attributes: ["uuid", "shiftName", "fromTime", "toTime", "color"],
        transaction
      });

      employee.dataValues.availableShifts = shifts;
      await transaction.commit();
      return employee;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getTodayData(organizationUuid, userLogin, type) {
    const transaction = await sequelize.transaction();
    try {
      if(type === "shift"){
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);
        const data = await ShiftEmployee.findOne({
          where: {
            organizationUuid,
            employeeUuid: userLogin,
            fromDate: {
              [Op.lte]: endOfDay
            },
            toDate: {
              [Op.gte]: startOfDay
            }
          },
          include: [
            {
              model: Shift,
              attributes: ["uuid", "shiftName"]
            }
          ],
          transaction,
          order: [['fromDate', 'ASC']]
        });
        
        await transaction.commit();
        return data;
      } else if(type === "break"){
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);     
        const shiftToday = await ShiftEmployee.findOne({
          where: {
            organizationUuid,
            employeeUuid: userLogin,
            fromDate: {
              [Op.lte]: endOfDay
            },
            toDate: {
              [Op.gte]: startOfDay
            }
          },
          include: [
            {
              model: Shift,
              attributes: ["uuid", "shiftName"]
            }
          ],
          transaction,
          order: [['fromDate', 'ASC']]
        });

        if (!shiftToday || !shiftToday.Shift) {
          await transaction.commit();
          return null;
        }
        const data = await AttendanceBreak.findOne({
          where: {
            organizationUuid,
            isActive: true
          },
          include: [
            {
              model: AttendanceBreakApplicableShift,
              as: "applicableShifts",
              where: {
                shiftUuid: shiftToday.Shift.uuid
              },
              required: true
            },
          ],
          transaction,
        });

        await transaction.commit();
        return data;
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getSalaryDetail(organizationsUuid, uuid, year, isRevise = false) {
    const transaction = await sequelize.transaction();
    try {
      if (year) {
        // GET data per bulan untuk 1 tahun (existing logic)
        const checking = await Employee.findOne({ 
          where: { 
            uuid: uuid, 
            organizationUuid: organizationsUuid 
          }, 
          transaction 
        });
        
        if (!checking) {
          throw new Throw()
            .customCode(404)
            .customMessage("Employee not found")
            .build();
        }
        
        // Array untuk menyimpan data bulanan
        const monthlyData = [];
        const monthNames = [
          'jan', 'feb', 'mar', 'apr', 'may', 'jun',
          'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
        ];
        
        // Loop untuk setiap bulan
        for (let month = 1; month <= 12; month++) {
          // Tanggal awal dan akhir bulan
          const startDate = new Date(year, month - 1, 1);
          const endDate = new Date(year, month, 0);
          
          const monthData = await SalaryDetail.findOne({
            where: {
              employeeUuid: uuid,
              organizationUuid: organizationsUuid,
              // Asumsi ada field tanggal di SalaryDetail
              createdAt: {
                [Op.between]: [startDate, endDate]
              }
            },
            include: [
              {
                model: SalaryDetailComponent,
              }
            ],
            transaction
          });
          
          // Buat object dengan nama bulan sebagai key
          const monthResult = {
            [monthNames[month - 1]]: monthData || {}
          };
          
          monthlyData.push(monthResult);
        }
        
        await transaction.commit();
        return monthlyData;
      } else if (isRevise) {
        // GET SalaryDetailRevise data (similar to else but with SalaryDetailRevise)
        const checking = await Employee.findOne({ 
          where: { 
            uuid: uuid, 
            organizationUuid: organizationsUuid 
          }, 
          transaction 
        });
        
        if (!checking) {
          throw new Throw()
            .customCode(404)
            .customMessage("Employee not found")
            .build();
        }
        
        const data = await SalaryDetailRevise.findOne({
          where: {
            employeeUuid: uuid,
            organizationUuid: organizationsUuid
          },
          include: [
            {
              model: SalaryDetailComponent,
              where: {
                salaryDetailReviseUuid: { 
                  [Op.ne]: null 
                }
              },
              required: false   // LEFT JOIN instead of INNER JOIN
            }
          ],
          transaction
        });
        await transaction.commit();
        return data;
      } else {
        // Original monthly logic (unchanged)
        const checking = await Employee.findOne({ 
          where: { 
            uuid: uuid, 
            organizationUuid: organizationsUuid 
          }, 
          transaction 
        });
        
        if (!checking) {
          throw new Throw()
            .customCode(404)
            .customMessage("Employee not found")
            .build();
        }
        
        const data = await SalaryDetail.findOne({
          where: {
            employeeUuid: uuid,
            organizationUuid: organizationsUuid
          },
          include: [
            {
              model: SalaryDetailComponent,
              include: [
                {
                  model: SalaryComponentReimbursement,
                }
              ], 
            }
          ],
          transaction
        });

        await transaction.commit();
        return data;
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getPersonalDetail(organizationsUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      let data = await EmployeePersonalDetail.findOne({ 
        where: { 
          employeeUuid: uuid, 
          organizationUuid: organizationsUuid 
        },
        include: [{
          model: WorkExperience,
          as: "WorkExperiences",
          order: [['fromDate', 'DESC']]
        },{
          model: EmploymentType,
        },{
          model: Organizations,
          attributes: ["uuid", "countryId", "addressLine1", "addressLine2", "addressLine3", "stateId", "cityId", "postalCode"],
          include: [
            {
              model: State,
              attributes: ["name", "id"],
            },{
              model: City,
              attributes: ["name", "id"],
            },{
              model: Country,
              attributes: ["name", "id"],
            },
          ]
        },{
          model: EducationDetail,
          as: "EducationDetails",
        },{
          model: Employee,
          attributes: {
            exclude: ["password", "createdAt", "updatedAt"],
          },
          include: [{
            model: Designation,
            attributes: ["name", "uuid"],
          },
          {
            model: Departement,
            attributes: ["name", "uuid"],
          }]
        }],
        transaction 
      });
      
      if (!data) {
        data = {};
      } else {
        // Konversi ke plain object
        data = data.toJSON(); // atau data.get({ plain: true })
      }
      
      // Sekarang bisa tambahkan custom properties
      const employeeData = await Employee.findByPk(uuid, {
        attributes: {
          exclude: ["password", "createdAt", "updatedAt"],
          include: ["isEnablePortalAccess", "uuid"],
        },
        transaction,
      });
      
      const roleOrganization = await Role.findAll({
        where: { 
          organizationUuid: organizationsUuid,
          status: "active"
        },
        transaction,
      });

      // Tambahkan sebagai properties
      data.employeeData = employeeData?.toJSON() || null;
      data.roleOrganization = roleOrganization.map(role => role.toJSON());
      
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getWorkShift(organizationUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const data = await ShiftEmployee.findAll({
        where: {
          organizationUuid,
          employeeUuid: uuid,
        },
        include: [
          {
            model: Shift,
          }
        ],
        transaction,
        order: [['fromDate', 'ASC']]
      });
      await transaction.commit();
      return data
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async invitationValidation(uuid) {
    const transaction = await sequelize.transaction();
    try {
      const employee = await Employee.findByPk(uuid, {
        include: [
          {
            model: Role,
            as: 'role'
          },
        ],
        transaction
      });
      if (!employee) {
        throw new Error("Employee not found");
      }
      
      if(employee?.role?.name === "DEFAULT"){
        const standardEmployeeRole = await Role.findOne({ 
          where: { name: "STANDARD_EMPLOYEE" },
          transaction 
        });
        if (!standardEmployeeRole) {
          throw new Error("Role not found");
        }
  
        employee.roleUuid = standardEmployeeRole.uuid;
        await employee.save({ transaction });
      }

      await transaction.commit();
      return "Success";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceEmployee