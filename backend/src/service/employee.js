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
  AttendanceAndUser,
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
  BreakEmployee,
  ReimbursementEmployeePortalBill,
  PersonalDetailPaymentInformation,
  PayrunEmployeeSummary,
  PayrunRecordPayment,
  EffectiveDayBreakPlan,
  Payrun,
  EmployeeExitPayrun,
  ExitEmployeePoi,
  LeaveEmployee,
  DownloadHistoryPayrun,
  EmployeeRegilastion,
  AdditionalUserInvitation,
  EmployeeCompletionStatus,
  AdditionalUser,
  Loan,
  LoanPayment,
  LoanPause,
  PayRunRestriction,
  ReimbursementEmployeePortal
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
const MiddlewareAuth = require('../middlewares/auth');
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
            { model: EmployeePersonalDetail, required: false },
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
          { model: EmployeePersonalDetail, required: false },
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
        include: [{
          model: EmployeeCompletionStatus,
          as: 'EmployeeCompletionStatus',
          required: false
        }]
      });
      
      if (data) {
        const plainData = data.get ? data.get({ plain: true }) : data;
        
        // Check actual data existence to determine completion status
        const [salaryDetail, personalDetail, bankDetail] = await Promise.all([
          SalaryDetail.findOne({ where: { employeeUuid: uuid } }),
          EmployeePersonalDetail.findOne({ where: { employeeUuid: uuid } }),
          PersonalDetailPaymentInformation.findOne({ where: { employeeUuid: uuid } })
        ]);
        
        // Use completion status from DB if exists, otherwise check actual data
        let completionStatus;
        if (plainData.EmployeeCompletionStatus) {
          completionStatus = {
            basicDetailsCompleted: plainData.EmployeeCompletionStatus.basicDetailsCompleted,
            salaryDetailCompleted: plainData.EmployeeCompletionStatus.salaryDetailCompleted || !!salaryDetail,
            personalDetailCompleted: plainData.EmployeeCompletionStatus.personalDetailCompleted || !!personalDetail,
            bankDetailCompleted: plainData.EmployeeCompletionStatus.bankDetailCompleted || !!bankDetail
          };
        } else {
          // Check actual data if no completion status exists
          completionStatus = {
            basicDetailsCompleted: true, // Employee exists, so basic is done
            salaryDetailCompleted: !!salaryDetail,
            personalDetailCompleted: !!personalDetail,
            bankDetailCompleted: !!bankDetail
          };
        }
        
        plainData.completionStatus = completionStatus;
        delete plainData.EmployeeCompletionStatus; // Remove nested object
        return plainData;
      }
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  // Helper function to update completion status
  static async updateCompletionStatus(employeeUuid, step, isCompleted, transaction) {
    try {
      let completionStatus = await EmployeeCompletionStatus.findOne({
        where: { employeeUuid },
        transaction
      });

      if (!completionStatus) {
        completionStatus = await EmployeeCompletionStatus.create({
          employeeUuid,
          basicDetailsCompleted: false,
          salaryDetailCompleted: false,
          personalDetailCompleted: false,
          bankDetailCompleted: false
        }, { transaction });
      }

      // Update specific step
      const stepMap = {
        'basic': 'basicDetailsCompleted',
        'salary': 'salaryDetailCompleted',
        'personal': 'personalDetailCompleted',
        'bank': 'bankDetailCompleted'
      };

      const fieldName = stepMap[step];
      if (fieldName) {
        completionStatus[fieldName] = isCompleted;
        await completionStatus.save({ transaction });
      }

      return completionStatus;
    } catch (error) {
      throw error;
    }
  }

  static async getOptions(organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const employeeData = await Employee.findAll({
        where: { 
          organizationUuid,
          stepComplated: 3,
        },
        attributes: ['uuid', 'firstName', 'middleName', 'lastName', 'employeeId'],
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
      await transaction.rollback();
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

      // Validate SPK Account Number for Brunei Citizen and Permanent
      if ((input?.citizenCategory === 'Brunei Citizen' || input?.citizenCategory === 'Permanent') && 
          (!input?.spkAccountNumber || input?.spkAccountNumber.trim() === '')) {
        const err = new Error("SPK Account Number is required for Brunei Citizen and Permanent residents");
        err.name = "Custom";
        err.code = 400;
        throw err;
      }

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
        stepComplated: input?.stepComplated || 1, // Set to 1 when BasicDetails is created
      };
      
      const newEmployee = await Employee.create(formData, { transaction });
      
      // Create completion status with basicDetailsCompleted = true
      await ServiceEmployee.updateCompletionStatus(newEmployee.uuid, 'basic', true, transaction);
      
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
        viewsTemplate = viewsTemplate.replace(/{{link}}/g, linkFormat);
        viewsTemplate = viewsTemplate.replace(/{{organizationName}}/g, organization?.name || 'the organization');
        viewsTemplate = viewsTemplate.replace(/{{password}}/g, code);
        await mailer.sendMail({
          from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
          to: `${formData?.email}`,
          subject: "Tekydoct Payroll - Invite Employee",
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

  static async update(input, organizationsUuid, uuid, auth, isPaymentInformation, isAddEmployee) {
    const transaction = await sequelize.transaction();
    try {
      // Case 1: Update dari halaman detail employee biasa
      // isAddEmployee = false, isPaymentInformation = false
      // Hanya update tabel Employee (basic info) tanpa sentuh EmployeePersonalDetail
      if (!isAddEmployee && !isPaymentInformation) {
        const parseDate = (dateValue) => {
          if (!dateValue) return null;
          const parsedDate = new Date(dateValue);
          return isNaN(parsedDate.getTime()) ? null : parsedDate;
        };

        const checkingEmployee = await Employee.findOne({
          where: {
            uuid,
            organizationUuid: organizationsUuid,
          },
          transaction,
        });

        if (!checkingEmployee) {
          throw new Error("Employee not found");
        }

        // Validate SPK Account Number for Brunei Citizen and Permanent
        const citizenCategoryToCheck = input?.citizenCategory !== undefined ? input.citizenCategory : checkingEmployee.citizenCategory;
        const spkAccountNumberToCheck = input?.spkAccountNumber !== undefined ? input.spkAccountNumber : checkingEmployee.spkAccountNumber;
        
        if ((citizenCategoryToCheck === 'Brunei Citizen' || citizenCategoryToCheck === 'Permanent') && 
            (!spkAccountNumberToCheck || (typeof spkAccountNumberToCheck === 'string' && spkAccountNumberToCheck.trim() === ''))) {
          const err = new Error("SPK Account Number is required for Brunei Citizen and Permanent residents");
          err.name = "Custom";
          err.code = 400;
          throw err;
        }

        // Bangun payload update hanya dari field yang dikirim FE
        const employeeUpdateData = {};
        const assignIfPresent = (fieldName, value) => {
          if (value !== undefined) {
            employeeUpdateData[fieldName] = value;
          }
        };

        assignIfPresent("firstName", input.firstName);
        assignIfPresent("middleName", input.middleName);
        assignIfPresent("lastName", input.lastName);
        assignIfPresent("email", input.emailAddress);
        assignIfPresent("phoneNumber", input.phoneNumber);
        assignIfPresent("phoneNumber2", input.phoneNumber2);
        assignIfPresent("gender", input.gender);
        assignIfPresent("workLocationUuid", input.workLocationUuid);
        assignIfPresent("designationUuid", input.designationUuid);
        assignIfPresent("departementUuid", input.departementUuid);
        assignIfPresent("roleUuid", input.roleUuid);
        assignIfPresent("employeeId", input.employeeId);
        if (input.dateOfJoining !== undefined) {
          employeeUpdateData.joinDate = parseDate(input.dateOfJoining);
        }
        assignIfPresent("workPhone1PhoneCode", input.workPhone1PhoneCode);
        assignIfPresent("workPhone1FlagIso", input.workPhone1FlagIso);
        assignIfPresent("workPhone2PhoneCode", input.workPhone2PhoneCode);
        assignIfPresent("workPhone2FlagIso", input.workPhone2FlagIso);
        assignIfPresent("citizenCategory", input.citizenCategory);
        assignIfPresent("icType", input.icType);
        assignIfPresent("spkAccountNumber", input.spkAccountNumber);
        if (input.status !== undefined) {
          employeeUpdateData.status = input.status;
        }
        if (input.isEnablePortalAccess !== undefined) {
          employeeUpdateData.isEnablePortalAccess = input.isEnablePortalAccess;
        }

        await checkingEmployee.update(employeeUpdateData, { transaction });

        // Sinkronkan Nick Name ke EmployeePersonalDetail.nickname
        // Kalau record belum ada, buat baru dengan minimal data
        if (input.nickName !== undefined) {
          let personalDetail = await EmployeePersonalDetail.findOne({
            where: {
              employeeUuid: uuid,
              organizationUuid: organizationsUuid,
            },
            transaction,
          });

          if (personalDetail) {
            await personalDetail.update(
              { nickname: input.nickName },
              { transaction }
            );
          } else {
            // Cari employmentTypeUuid dari EmployeePersonalDetail lain di org yang sama
            let employmentTypeUuid = input.employmentTypeUuid;
            if (!employmentTypeUuid) {
              const existingPersonalDetail = await EmployeePersonalDetail.findOne({
                where: { organizationUuid: organizationsUuid },
                attributes: ['employmentTypeUuid'],
                transaction,
              });
              if (existingPersonalDetail?.employmentTypeUuid) {
                employmentTypeUuid = existingPersonalDetail.employmentTypeUuid;
              } else {
                // Fallback: cari EmploymentType pertama yang ada
                const firstEmploymentType = await EmploymentType.findOne({
                  attributes: ['uuid'],
                  transaction,
                });
                if (firstEmploymentType) {
                  employmentTypeUuid = firstEmploymentType.uuid;
                }
              }
            }

            if (employmentTypeUuid) {
              await EmployeePersonalDetail.create(
                {
                  employeeUuid: uuid,
                  organizationUuid: organizationsUuid,
                  employmentTypeUuid: employmentTypeUuid,
                  nickname: input.nickName,
                },
                { transaction }
              );
            }
          }
        }
        
        await transaction.commit();
        return "Success Update Employee Information";
      }

      // Case 2: Flow Add Employee (step personal detail)
      if(isAddEmployee){
        const checking = await EmployeePersonalDetail.findOne({
          where: {
            employeeUuid: uuid, 
            organizationUuid: organizationsUuid 
          },
          transaction
        });
        
        // Sanitize empty date strings jadi null
        const sanitizedInput = {
          ...input,
          probationEndDate: input.probationEndDate || null,
          workPermitExpiry: input.workPermitExpiry || null,
          dateOfExit: input.dateOfExit || null,
          dateOfBirth: input.dateOfBirth || null,
          employeeUuid: uuid, 
          organizationUuid: organizationsUuid 
        };
        
        if (checking) {
          const hasEditPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid, 
            "Basic And Personal Details", 
            "Edit"
          )
          if (!hasEditPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to edit`)
              .build()
          }
          await checking.update(sanitizedInput, { transaction });

          // Sinkronkan basic info ke tabel Employee
          const employee = await Employee.findOne({
            where: {
              uuid,
              organizationUuid: organizationsUuid,
            },
            transaction,
          });

          if (employee) {
            await employee.update({
              firstName: input.firstName,
              middleName: input.middleName,
              lastName: input.lastName,
              joinDate: input.dateOfJoining || employee.joinDate,
              phoneNumber: input.phoneNumber || employee.phoneNumber,
              phoneCode: input.workPhone1PhoneCode || input.personalMobilePhoneCode || employee.phoneCode,
              flagIso: input.workPhone1FlagIso || input.personalMobileFlagIso || employee.flagIso,
              gender: input.gender || employee.gender,
              workLocationUuid: input.workLocationUuid || employee.workLocationUuid,
              designationUuid: input.designationUuid || employee.designationUuid,
              departementUuid: input.departementUuid || employee.departementUuid,
              employeeId: input.employeeId || employee.employeeId,
              email: input.emailAddress || employee.email,
              status: input.status || employee.status,
              isEnablePortalAccess: typeof input.isEnablePortalAccess === 'boolean'
                ? input.isEnablePortalAccess
                : employee.isEnablePortalAccess,
              citizenCategory: input.citizenCategory || employee.citizenCategory,
              icType: input.icType || employee.icType,
              spkAccountNumber: input.spkAccountNumber || employee.spkAccountNumber,
              phoneNumber2: input.phoneNumber2 || employee.phoneNumber2,
              workPhone1PhoneCode: input.workPhone1PhoneCode || employee.workPhone1PhoneCode,
              workPhone1FlagIso: input.workPhone1FlagIso || employee.workPhone1FlagIso,
              workPhone2PhoneCode: input.workPhone2PhoneCode || employee.workPhone2PhoneCode,
              workPhone2FlagIso: input.workPhone2FlagIso || employee.workPhone2FlagIso,
            }, { transaction });
          }
          
          // Update stepComplated to 3 when PersonalDetails is completed in Add Employee flow
          const employeeStepCompletion = await Employee.findByPk(
            uuid,
            { transaction }
          );
          if (employeeStepCompletion) {
            employeeStepCompletion.stepComplated = updateStepCompletion(
              employeeStepCompletion.stepComplated, 
              3
            );
            await employeeStepCompletion.save({ transaction });
          }
          
          // Update completion status - personal detail completed
          await ServiceEmployee.updateCompletionStatus(uuid, 'personal', true, transaction);
          
          await transaction.commit();
          return "Success Edit Employee Information";
        } else {
          const hasCreatePermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid, 
            "Basic And Personal Details", 
            "Create"
          )
          if (!hasCreatePermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to create`)
              .build()
          }
          
          await EmployeePersonalDetail.create(sanitizedInput, { transaction });

          // Sinkronkan basic info ke tabel Employee (saat pertama kali buat Personal Detail)
          const employee = await Employee.findOne({
            where: {
              uuid,
              organizationUuid: organizationsUuid,
            },
            transaction,
          });

          if (employee) {
            await employee.update({
              firstName: input.firstName,
              middleName: input.middleName,
              lastName: input.lastName,
              joinDate: input.dateOfJoining || employee.joinDate,
              phoneNumber: input.phoneNumber || employee.phoneNumber,
              phoneCode: input.workPhone1PhoneCode || input.personalMobilePhoneCode || employee.phoneCode,
              flagIso: input.workPhone1FlagIso || input.personalMobileFlagIso || employee.flagIso,
              gender: input.gender || employee.gender,
              workLocationUuid: input.workLocationUuid || employee.workLocationUuid,
              designationUuid: input.designationUuid || employee.designationUuid,
              departementUuid: input.departementUuid || employee.departementUuid,
              employeeId: input.employeeId || employee.employeeId,
              email: input.emailAddress || employee.email,
              status: input.status || employee.status,
              isEnablePortalAccess: typeof input.isEnablePortalAccess === 'boolean'
                ? input.isEnablePortalAccess
                : employee.isEnablePortalAccess,
              citizenCategory: input.citizenCategory || employee.citizenCategory,
              icType: input.icType || employee.icType,
              spkAccountNumber: input.spkAccountNumber || employee.spkAccountNumber,
              phoneNumber2: input.phoneNumber2 || employee.phoneNumber2,
              workPhone1PhoneCode: input.workPhone1PhoneCode || employee.workPhone1PhoneCode,
              workPhone1FlagIso: input.workPhone1FlagIso || employee.workPhone1FlagIso,
              workPhone2PhoneCode: input.workPhone2PhoneCode || employee.workPhone2PhoneCode,
              workPhone2FlagIso: input.workPhone2FlagIso || employee.workPhone2FlagIso,
            }, { transaction });
          }
          
          // Update stepComplated to 3 when PersonalDetails is created in Add Employee flow
          const employeeStepCompletion = await Employee.findByPk(
            uuid,
            { transaction }
          );
          if (employeeStepCompletion) {
            employeeStepCompletion.stepComplated = updateStepCompletion(
              employeeStepCompletion.stepComplated, 
              3
            );
            await employeeStepCompletion.save({ transaction });
          }
          
          // Update completion status - personal detail completed
          await ServiceEmployee.updateCompletionStatus(uuid, 'personal', true, transaction);
          
          await transaction.commit();
          return "Success Create Employee Information";
        }
      }
      if(isPaymentInformation){
        const checking = await PersonalDetailPaymentInformation.findOne({
          where: {
            employeeUuid: uuid, 
            organizationUuid: organizationsUuid 
          },
          transaction
        });
        
        if (checking) {
          const hasEditPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid, 
            "Payment Information", 
            "Edit"
          )
          if (!hasEditPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to edit`)
              .build()
          }
          // Update existing record
          await checking.update({
            paymentMethod: input.personalDetailPaymentInformation.paymentMethod,
            bankName: input.personalDetailPaymentInformation.bankName,
            accountHolderName: input.personalDetailPaymentInformation.accountHolderName,
            accountNumber: input.personalDetailPaymentInformation.accountNumber,
            accountType: input.personalDetailPaymentInformation.accountType,
          }, { transaction });
          
          // Update completion status - bank detail completed
          await ServiceEmployee.updateCompletionStatus(uuid, 'bank', true, transaction);
          
          await transaction.commit();
          return "Success Update Employee Payment Information";
        } else {
          const hasCreatePermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid, 
            "Payment Information", 
            "Create"
          )
          if (!hasCreatePermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to create`)
              .build()
          }
          // Create new record
          await PersonalDetailPaymentInformation.create({
            employeeUuid: uuid,
            organizationUuid: organizationsUuid,
            paymentMethod: input.personalDetailPaymentInformation.paymentMethod,
            bankName: input.personalDetailPaymentInformation.bankName,
            accountHolderName: input.personalDetailPaymentInformation.accountHolderName,
            accountNumber: input.personalDetailPaymentInformation.accountNumber,
            accountType: input.personalDetailPaymentInformation.accountType,
          }, { transaction });
          
          // Update completion status - bank detail completed
          await ServiceEmployee.updateCompletionStatus(uuid, 'bank', true, transaction);
          
          await transaction.commit();
          return "Success Create Employee Payment Information";
        }
      }
      // Khusus permintaan yang HANYA ingin update portal access (bukan form Basic & Personal)
      const bodyKeys = Object.keys(input || {});
      const isOnlyPortalAccessUpdate =
        bodyKeys.length === 1 && bodyKeys[0] === 'isEnablePortalAccess';

      if (isOnlyPortalAccessUpdate && input?.isEnablePortalAccess !== undefined) {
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
      
      // ValidationEmpoyee dinonaktifkan untuk update personal-detail dari FE
      // karena FE bisa mengirim data parsial (tidak semua field wajib terisi).
      // Validasi tetap dilakukan saat create Employee (ServiceEmployee.create).
      // new ValidationEmpoyee(input)
      //   .withDateOfBirth()
      //   .withGender()
      //   .withFirstName()
      //   .withLastName()
      //   .withEmailAddress()
      //   .withDepartement()
      //   .withWorkLocation()
      //   .withDesignation()
      //   .withDateOfJoining()
      //   .withRole()
      //   .withEmploymentType()
      //   .withEmployeeStatus()
      //   // .withAboutMe() // Commented out - validation disabled (user request)
      //   .withIcNumber()
      //   .withDrivingLicense()
      //   .withPassportNumber()
      //   .withPhoneNumber()
      //   .withPersonalMobile()
      //   .withPresentAddressLine1()
      //   .withPresentCity()
      //   .withPresentState()
      //   .withPresentCountry()
      //   .withPresentPostCode()
      //   .withPermanentAddressLine1()
      //   // Commented out - Permanent address validation disabled (user request)
      //   // .withPermanentCity()
      //   // .withPermanentState()
      //   // .withPermanentCountry()
      //   .withPermanentPostCode()
      //   .build()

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

      // Cek Employee exist
      const checkingEmployee = await Employee.findOne({
        where: {
          uuid,
          organizationUuid: organizationsUuid,
        },
        transaction,
      });

      if (!checkingEmployee) {
        throw new Error('Employee not found');
      }

      // Prepare data untuk Employee table (fields yang ada di Employee model)
      const employeeUpdateData = {
        firstName: input.firstName,
        middleName: input.middleName,
        lastName: input.lastName,
        email: input.emailAddress,
        phoneNumber: input.phoneNumber,
        phoneNumber2: input.phoneNumber2,
        gender: input.gender,
        workLocationUuid: input.workLocationUuid,
        designationUuid: input.designationUuid,
        departementUuid: input.departementUuid,
        roleUuid: input.roleUuid,
        employeeId: input.employeeId,
        joinDate: parseDate(input.dateOfJoining),
        workPhone1PhoneCode: input.workPhone1PhoneCode,
        workPhone1FlagIso: input.workPhone1FlagIso,
        workPhone2PhoneCode: input.workPhone2PhoneCode,
        workPhone2FlagIso: input.workPhone2FlagIso,
        citizenCategory: input.citizenCategory,
        icType: input.icType,
        spkAccountNumber: input.spkAccountNumber,
        isStatutoryComponents: input?.statutoryComponents?.spk || false,
        // Update employee status (active/inactive)
        status: input.status || 'active',
        // Update enable portal access
        isEnablePortalAccess: input?.isEnablePortalAccess !== undefined ? input.isEnablePortalAccess : false,
      };

      // Update Employee table
      await checkingEmployee.update(employeeUpdateData, { transaction });

      // Cek EmployeePersonalDetail exist
      const checking = await EmployeePersonalDetail.findOne({ 
        where: { 
          employeeUuid: uuid, 
          organizationUuid: organizationsUuid 
        }, 
        transaction 
      });

      // Prepare data untuk EmployeePersonalDetail table
      const employeePersonalData = {
        nickname: input.nickname,
        probationEndDate: parseDate(input.probationEndDate),
        spk: input?.statutoryComponents?.spk || false,
        // employmentTypeUuid required di create awal.
        // Saat update, kalau FE tidak kirim / kosong, kita TIDAK override agar tidak memicu validasi notNull/isUUID.
        ...(input.employmentTypeUuid
          ? { employmentTypeUuid: input.employmentTypeUuid }
          : {}),
        // REMOVED: citizenshipCategory, idType, idNumber (moved to Employee table)
        workPermitPassDetails: input.workPermitPassDetails,
        employeeStatus: input.employeeStatus,
        dateOfExit: parseDate(input.dateOfExit),
        systemRole: input.systemRole,
        workPermitExpiry: parseDate(input.workPermitExpiry),
        tapNo: input.tapNo,
        scpNo: input.scpNo,
        spkNo: input.spkNo,
        dateOfBirth: parseDate(input.dateOfBirth),
        age: parseInteger(input.age),
        maritalStatus: input.maritalStatus,
        residentialStatus: input.residentialStatus,
        // Convert null to empty string for aboutMe
        aboutMe: input.aboutMe === null || input.aboutMe === undefined ? "" : input.aboutMe,
        bloodGroup: input.bloodGroup,
        personalMobile: input.personalMobile,
        personalEmail: input.personalEmail,
        personalMobilePhoneCode: input.personalMobilePhoneCode,
        personalMobileFlagIso: input.personalMobileFlagIso,
        emergencyContactName: input.emergencyContactName,
        emergencyContactRelationship: input.emergencyContactRelationship,
        emergencyContactMobile: input.emergencyContactMobile,
        emergencyContactAddress: input.emergencyContactAddress,
        presentAddressLine1: input.presentAddressLine1,
        presentAddressLine2: input.presentAddressLine2,
        presentPostcode: input.presentPostcode,
        presentCountryUuid: input.presentCountryUuid,
        presentCityUuid: input.presentCityUuid,
        presentStateUuid: input.presentStateUuid,
        permanentAddressLine1: input.permanentAddressLine1,
        permanentAddressLine2: input.permanentAddressLine2,
        permanentPostcode: input.permanentPostcode,
        permanentCountryUuid: input.permanentCountryUuid,
        permanentCityUuid: input.permanentCityUuid,
        permanentStateUuid: input.permanentStateUuid,
        sameAsPresentAddress: input.sameAsPresentAddress,
        FatherName: input.FatherName,
        differentlyAbledType: input.differentlyAbledType,
        icNumber: input.icNumber,
        drivingLicense: input.drivingLicense,
        passportNumber: input.passportNumber,
        employeeUuid: uuid,
        organizationUuid: organizationsUuid,
      };

      let employeePersonalDetail;
      if (checking) {
        const hasEditPermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid, 
          "Basic And Personal Details", 
          "Edit"
        );
        if (!hasEditPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        }
        await checking.update(employeePersonalData, { transaction });
        employeePersonalDetail = checking;
      } else {
        const hasCreatePermission = await MiddlewareAuth.checkPermission(
          auth.roleUuid, 
          "Basic And Personal Details", 
          "Create"
        );
        if (!hasCreatePermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to create`)
            .build();
        }
        employeePersonalDetail = await EmployeePersonalDetail.create(employeePersonalData, { transaction });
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

  static async updateSalaryDetail(input, organizationsUuid, uuid, isRevise=false, auth) {
    const transaction = await sequelize.transaction();
    try {
      // DEFINE HELPER FUNCTION FIRST (untuk kedua flow)
      const getAmountOrPercentage = (amount, percentage) => {
        // Check amount first, but if amount is 0, check percentage
        if (amount !== null && amount !== undefined && amount !== "") {
          const parsedAmount = parseFloat(amount);
          if (!isNaN(parsedAmount) && parsedAmount > 0) {
            return parsedAmount.toString();
          }
        }
        // If amount is 0 or empty, use percentage
        if (percentage !== null && percentage !== undefined && percentage !== "") {
          const parsedPercentage = parseFloat(percentage);
          if (!isNaN(parsedPercentage) && parsedPercentage > 0) {
            return parsedPercentage.toString();
          }
        }
        return "0";
      };

      if (isRevise) {
        // ===== FLOW REVISE =====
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
          payoutMonth: input.payoutMonth ? new Date(input.payoutMonth) : null,  
        };

        let existingRevision = await SalaryDetailRevise.findOne({
          where: { organizationUuid: organizationsUuid, employeeUuid: uuid },
          transaction
        });

        let salaryDetailReviseUuid;

        if (existingRevision) {
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid, 
            "Salary Revision", 
            "Edit"
          );
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to create`)
              .build();
          }
          await existingRevision.update(body, { transaction });
          salaryDetailReviseUuid = existingRevision.uuid;

          await SalaryDetailComponent.destroy({
            where: { salaryDetailReviseUuid: salaryDetailReviseUuid },
            transaction
          });
        } else {
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid, 
            "Salary Revision", 
            "Create"
          );
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to create`)
              .build();
          }
          const salaryDetailRevise = await SalaryDetailRevise.create(body, { transaction });
          salaryDetailReviseUuid = salaryDetailRevise.uuid;
        }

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

        // Handle Basic Component
        if (input?.selectedBasicComponent) {
          const amount = getAmountOrPercentage(input?.basicAmount, input?.basicPercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedBasicComponent,
              amount: amount,
              type: "Basic"
            }, { transaction });
          }
        }

        // Handle House Rent Allowance
        if (input?.selectedHouseRentAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.hraAmount, input?.hraPercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedHouseRentAllowanceComponent,
              amount: amount,
              type: "House Rent Allowance"
            }, { transaction });
          }
        }

        // Handle Dearness Allowance
        if (input?.selectedDearnessAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.dearnessAllowanceAmount, input?.dearnessAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedDearnessAllowanceComponent,
              amount: amount,
              type: "Dearness Allowance"
            }, { transaction });
          }
        }

        // Handle Conveyance Allowance
        if (input?.selectedConveyanceAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.conveyanceAllowanceAmount, input?.conveyanceAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedConveyanceAllowanceComponent,
              amount: amount,
              type: "Conveyance Allowance"
            }, { transaction });
          }
        }

        // Handle Children Education Allowance
        if (input?.selectedChildrenEducationAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.childrenEducationAllowanceAmount, input?.childrenEducationAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedChildrenEducationAllowanceComponent,
              amount: amount,
              type: "Children Education Allowance"
            }, { transaction });
          }
        }

        // Handle Hostel Expenditure Allowance
        if (input?.selectedHostelExpenditureAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.hostelExpenditureAllowanceAmount, input?.hostelExpenditureAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedHostelExpenditureAllowanceComponent,
              amount: amount,
              type: "Hostel Expenditure Allowance"
            }, { transaction });
          }
        }

        // Handle Transport Allowance
        if (input?.selectedTransportAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.transportAllowanceAmount, input?.transportAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedTransportAllowanceComponent,
              amount: amount,
              type: "Transport Allowance"
            }, { transaction });
          }
        }

        // Handle Helper Allowance
        if (input?.selectedHelperAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.helperAllowanceAmount, input?.helperAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedHelperAllowanceComponent,
              amount: amount,
              type: "Helper Allowance"
            }, { transaction });
          }
        }

        // Handle Travelling Allowance
        if (input?.selectedTravellingAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.travellingAllowanceAmount, input?.travellingAllowancePercentage);
          // Save even if amount is 0, as long as component is selected
          await SalaryDetailComponent.create({
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedTravellingAllowanceComponent,
            amount: amount,
            type: "Travelling Allowance"
          }, { transaction });
        }

        // Handle Uniform Allowance
        if (input?.selectedUniformAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.uniformAllowanceAmount, input?.uniformAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedUniformAllowanceComponent,
              amount: amount,
              type: "Uniform Allowance"
            }, { transaction });
          }
        }

        // Handle Daily Allowance
        if (input?.selectedDailyAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.dailyAllowanceAmount, input?.dailyAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedDailyAllowanceComponent,
              amount: amount,
              type: "Daily Allowance"
            }, { transaction });
          }
        }

        // Handle City Compensatory Allowance
        if (input?.selectedCityCompensatoryAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.cityCompensatoryAllowanceAmount, input?.cityCompensatoryAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedCityCompensatoryAllowanceComponent,
              amount: amount,
              type: "City Compensatory Allowance"
            }, { transaction });
          }
        }

        // Handle Overtime Allowance
        if (input?.selectedOvertimeAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.overtimeAllowanceAmount, input?.overtimeAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedOvertimeAllowanceComponent,
              amount: amount,
              type: "Overtime Allowance"
            }, { transaction });
          }
        }

        // Handle Telephone Allowance
        if (input?.selectedTelephoneAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.telephoneAllowanceAmount, input?.telephoneAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedTelephoneAllowanceComponent,
              amount: amount,
              type: "Telephone Allowance"
            }, { transaction });
          }
        }

        // Handle Fixed Medical Allowance
        if (input?.selectedFixedMedicalAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.fixedMedicalAllowanceAmount, input?.fixedMedicalAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedFixedMedicalAllowanceComponent,
              amount: amount,
              type: "Fixed Medical Allowance"
            }, { transaction });
          }
        }

        // Handle Project Allowance
        if (input?.selectedProjectAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.projectAllowanceAmount, input?.projectAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedProjectAllowanceComponent,
              amount: amount,
              type: "Project Allowance"
            }, { transaction });
          }
        }

        // Handle Food Allowance
        if (input?.selectedFoodAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.foodAllowanceAmount, input?.foodAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedFoodAllowanceComponent,
              amount: amount,
              type: "Food Allowance"
            }, { transaction });
          }
        }

        // Handle Holiday Allowance
        if (input?.selectedHolidayAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.holidayAllowanceAmount, input?.holidayAllowancePercentage);
          // Save even if amount is 0, as long as component is selected
          await SalaryDetailComponent.create({
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryDetailReviseUuid: salaryDetailReviseUuid,
            salaryComponentEarningUuid: input?.selectedHolidayAllowanceComponent,
            amount: amount,
            type: "Holiday Allowance"
          }, { transaction });
        }

        // Handle Entertainment Allowance
        if (input?.selectedEntertainmentAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.entertainmentAllowanceAmount, input?.entertainmentAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedEntertainmentAllowanceComponent,
              amount: amount,
              type: "Entertainment Allowance"
            }, { transaction });
          }
        }

        // Handle Food Coupon
        if (input?.selectedFoodCouponComponent) {
          const amount = getAmountOrPercentage(input?.foodCouponAmount, input?.foodCouponPercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedFoodCouponComponent,
              amount: amount,
              type: "Food Coupon"
            }, { transaction });
          }
        }

        // Handle Research Allowance
        if (input?.selectedResearchAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.researchAllowanceAmount, input?.researchAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedResearchAllowanceComponent,
              amount: amount,
              type: "Research Allowance"
            }, { transaction });
          }
        }

        // Handle Books And Periodicals Allowance
        if (input?.selectedBooksAndPeriodicalsAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.booksAndPeriodicalsAllowanceAmount, input?.booksAndPeriodicalsAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedBooksAndPeriodicalsAllowanceComponent,
              amount: amount,
              type: "Books And Periodicals Allowance"
            }, { transaction });
          }
        }

        // Handle Fuel Allowance
        if (input?.selectedFuelAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.fuelAllowanceAmount, input?.fuelAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedFuelAllowanceComponent,
              amount: amount,
              type: "Fuel Allowance"
            }, { transaction });
          }
        }

        // Handle Driver Allowance
        if (input?.selectedDriverAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.driverAllowanceAmount, input?.driverAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedDriverAllowanceComponent,
              amount: amount,
              type: "Driver Allowance"
            }, { transaction });
          }
        }

        // Handle Leave Travel Allowance
        if (input?.selectedLeaveTravelAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.leaveTravelAllowanceAmount, input?.leaveTravelAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedLeaveTravelAllowanceComponent,
              amount: amount,
              type: "Leave Travel Allowance"
            }, { transaction });
          }
        }

        // Handle Vehicle Maintenance Allowance
        if (input?.selectedVehicleMaintenanceAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.vehicleMaintenanceAllowanceAmount, input?.vehicleMaintenanceAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedVehicleMaintenanceAllowanceComponent,
              amount: amount,
              type: "Vehicle Maintenance Allowance"
            }, { transaction });
          }
        }

        // Handle Telephone And Internet Allowance
        if (input?.selectedTelephoneAndInternetAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.telephoneAndInternetAllowanceAmount, input?.telephoneAndInternetAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedTelephoneAndInternetAllowanceComponent,
              amount: amount,
              type: "Telephone And Internet Allowance"
            }, { transaction });
          }
        }

        // Handle Shift Allowance
        if (input?.selectedShiftAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.shiftAllowanceAmount, input?.shiftAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryDetailReviseUuid: salaryDetailReviseUuid,
              salaryComponentEarningUuid: input?.selectedShiftAllowanceComponent,
              amount: amount,
              type: "Shift Allowance"
            }, { transaction });
          }
        }

        // Handle Custom Allowances
        if (input?.customAllowances && Object.keys(input.customAllowances).length > 0) {
          for (const [componentUuid, amount] of Object.entries(input.customAllowances)) {
            if (amount !== null && amount !== undefined && amount !== "" && !isNaN(amount)) {
              const parsedAmount = parseFloat(amount);
              if (parsedAmount > 0) {
                await SalaryDetailComponent.create({
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryDetailReviseUuid: salaryDetailReviseUuid,
                  salaryComponentEarningUuid: componentUuid,
                  amount: parsedAmount,
                  type: "Custom Allowance"
                }, { transaction });
              }
            }
          }
        }

        // Handle Bonuses
        if (input?.bonuses && Object.keys(input.bonuses).length > 0) {
          for (const [componentUuid, bonus] of Object.entries(input.bonuses)) {
            if (bonus.amount !== null && bonus.amount !== undefined && bonus.amount !== "" && !isNaN(bonus.amount)) {
              const parsedAmount = parseFloat(bonus.amount);
              if (parsedAmount > 0) {
                await SalaryDetailComponent.create({
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryDetailReviseUuid: salaryDetailReviseUuid,
                  salaryComponentEarningUuid: componentUuid,
                  amount: parsedAmount,
                  type: "Bonus",
                  payoutDate: bonus.payoutDate ? new Date(bonus.payoutDate) : null
                }, { transaction });
              }
            }
          }
        }

        // Handle Commissions
        if (input?.commissions && Object.keys(input.commissions).length > 0) {
          for (const [componentUuid, commission] of Object.entries(input.commissions)) {
            if (commission.amount !== null && commission.amount !== undefined && commission.amount !== "" && !isNaN(commission.amount)) {
              const parsedAmount = parseFloat(commission.amount);
              if (parsedAmount > 0) {
                await SalaryDetailComponent.create({
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryDetailReviseUuid: salaryDetailReviseUuid,
                  salaryComponentEarningUuid: componentUuid,
                  amount: parsedAmount,
                  type: "Commission",
                  payoutDate: commission.payoutDate ? new Date(commission.payoutDate) : null
                }, { transaction });
              }
            }
          }
        }

        // Handle Gift Coupons
        if (input?.giftCoupons && Object.keys(input.giftCoupons).length > 0) {
          for (const [componentUuid, giftCoupon] of Object.entries(input.giftCoupons)) {
            if (giftCoupon.amount !== null && giftCoupon.amount !== undefined && giftCoupon.amount !== "" && !isNaN(giftCoupon.amount)) {
              const parsedAmount = parseFloat(giftCoupon.amount);
              if (parsedAmount > 0) {
                await SalaryDetailComponent.create({
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryDetailReviseUuid: salaryDetailReviseUuid,
                  salaryComponentEarningUuid: componentUuid,
                  amount: parsedAmount,
                  type: "Gift Coupon",
                  payoutDate: giftCoupon.payoutDate ? new Date(giftCoupon.payoutDate) : null
                }, { transaction });
              }
            }
          }
        }

        // Handle Reimbursements
        if (input?.reimbursements && Object.keys(input.reimbursements).length > 0) {
          for (const [componentUuid, amount] of Object.entries(input.reimbursements)) {
            const salaryComponentReimbursement = await SalaryComponentReimbursement.findOne({
              where: { uuid: componentUuid, organizationUuid: organizationsUuid },
              transaction
            });

            if (salaryComponentReimbursement) {
              const isFBP = salaryComponentReimbursement.includeFlexibleBenefit === true;
              const isSelected = input?.fbpSelections?.[componentUuid] === true;
              const shouldProcess = isFBP ? isSelected : true;

              if (shouldProcess && amount && !isNaN(amount)) {
                const parsedAmount = parseFloat(amount);
                if (parsedAmount > 0) {
                  await SalaryDetailComponent.create({
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryDetailReviseUuid: salaryDetailReviseUuid,
                    salaryComponentReimbursementUuid: componentUuid,
                    amount: parsedAmount,
                    type: "Reimbursements",
                    isChecked: isFBP ? isSelected : null
                  }, { transaction });
                }
              }
            }
          }
        }

        await transaction.commit();
        return existingRevision ? "Success Update Salary Revision" : "Success Create Salary Revision";
      } else {
        // ===== FLOW NON-REVISE =====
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
          employeeUuid: uuid
        };

        let existingSalary = await SalaryDetail.findOne({
          where: { employeeUuid: uuid, organizationUuid: organizationsUuid },
          transaction
        });

        if (existingSalary) {
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid, 
            "Salary Details", 
            "Edit"
          );
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to update`)
              .build();
          }
          await existingSalary.update(body, { transaction });
        } else {
          const hasPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid, 
            "Salary Details", 
            "Create"
          );
          if (!hasPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to create`)
              .build();
          }
          existingSalary = await SalaryDetail.create(body, { transaction });
        }

        const salaryDetailUuid = existingSalary.uuid;

        // DELETE ALL EXISTING COMPONENTS
        const componentsToDelete = await SalaryDetailComponent.findAll({
          where: {
            salaryDetailUuid: salaryDetailUuid,
            organizationUuid: organizationsUuid
          },
          attributes: ['uuid'],
          transaction
        });

        if (componentsToDelete.length > 0) {
          const componentUuids = componentsToDelete.map(c => c.uuid);
          
          await ReimbursementEmployeePortalBill.destroy({
            where: {
              salaryDetailComponentUuid: {
                [Op.in]: componentUuids
              }
            },
            transaction
          });
        }

        await SalaryDetailComponent.destroy({
          where: {
            salaryDetailUuid: salaryDetailUuid,
            organizationUuid: organizationsUuid
          },
          transaction
        });

        // Handle Basic Component
        if (input?.selectedBasicComponent) {
          const amount = getAmountOrPercentage(input?.basicAmount, input?.basicPercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedBasicComponent,
              amount: amount,
              type: "Basic"
            }, { transaction });
          }
        }

        // Handle House Rent Allowance
        if (input?.selectedHouseRentAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.hraAmount, input?.hraPercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedHouseRentAllowanceComponent,
              amount: amount,
              type: "House Rent Allowance"
            }, { transaction });
          }
        }

        // Handle Dearness Allowance
        if (input?.selectedDearnessAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.dearnessAllowanceAmount, input?.dearnessAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedDearnessAllowanceComponent,
              amount: amount,
              type: "Dearness Allowance"
            }, { transaction });
          }
        }

        // Handle Conveyance Allowance
        if (input?.selectedConveyanceAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.conveyanceAllowanceAmount, input?.conveyanceAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedConveyanceAllowanceComponent,
              amount: amount,
              type: "Conveyance Allowance"
            }, { transaction });
          }
        }

        // Handle Children Education Allowance
        if (input?.selectedChildrenEducationAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.childrenEducationAllowanceAmount, input?.childrenEducationAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedChildrenEducationAllowanceComponent,
              amount: amount,
              type: "Children Education Allowance"
            }, { transaction });
          }
        }

        // Handle Hostel Expenditure Allowance
        if (input?.selectedHostelExpenditureAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.hostelExpenditureAllowanceAmount, input?.hostelExpenditureAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedHostelExpenditureAllowanceComponent,
              amount: amount,
              type: "Hostel Expenditure Allowance"
            }, { transaction });
          }
        }

        // Handle Transport Allowance
        if (input?.selectedTransportAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.transportAllowanceAmount, input?.transportAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedTransportAllowanceComponent,
              amount: amount,
              type: "Transport Allowance"
            }, { transaction });
          }
        }

        // Handle Helper Allowance
        if (input?.selectedHelperAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.helperAllowanceAmount, input?.helperAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedHelperAllowanceComponent,
              amount: amount,
              type: "Helper Allowance"
            }, { transaction });
          }
        }

        // Handle Travelling Allowance
        if (input?.selectedTravellingAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.travellingAllowanceAmount, input?.travellingAllowancePercentage);
          // Save even if amount is 0, as long as component is selected
          await SalaryDetailComponent.create({
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedTravellingAllowanceComponent,
            amount: amount,
            type: "Travelling Allowance"
          }, { transaction });
        }

        // Handle Uniform Allowance
        if (input?.selectedUniformAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.uniformAllowanceAmount, input?.uniformAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedUniformAllowanceComponent,
              amount: amount,
              type: "Uniform Allowance"
            }, { transaction });
          }
        }

        // Handle Daily Allowance
        if (input?.selectedDailyAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.dailyAllowanceAmount, input?.dailyAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedDailyAllowanceComponent,
              amount: amount,
              type: "Daily Allowance"
            }, { transaction });
          }
        }

        // Handle City Compensatory Allowance
        if (input?.selectedCityCompensatoryAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.cityCompensatoryAllowanceAmount, input?.cityCompensatoryAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedCityCompensatoryAllowanceComponent,
              amount: amount,
              type: "City Compensatory Allowance"
            }, { transaction });
          }
        }

        // Handle Overtime Allowance
        if (input?.selectedOvertimeAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.overtimeAllowanceAmount, input?.overtimeAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedOvertimeAllowanceComponent,
              amount: amount,
              type: "Overtime Allowance"
            }, { transaction });
          }
        }

        // Handle Telephone Allowance
        if (input?.selectedTelephoneAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.telephoneAllowanceAmount, input?.telephoneAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedTelephoneAllowanceComponent,
              amount: amount,
              type: "Telephone Allowance"
            }, { transaction });
          }
        }

        // Handle Fixed Medical Allowance
        if (input?.selectedFixedMedicalAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.fixedMedicalAllowanceAmount, input?.fixedMedicalAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedFixedMedicalAllowanceComponent,
              amount: amount,
              type: "Fixed Medical Allowance"
            }, { transaction });
          }
        }

        // Handle Project Allowance
        if (input?.selectedProjectAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.projectAllowanceAmount, input?.projectAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedProjectAllowanceComponent,
              amount: amount,
              type: "Project Allowance"
            }, { transaction });
          }
        }

        // Handle Food Allowance
        if (input?.selectedFoodAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.foodAllowanceAmount, input?.foodAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedFoodAllowanceComponent,
              amount: amount,
              type: "Food Allowance"
            }, { transaction });
          }
        }

        // Handle Holiday Allowance
        if (input?.selectedHolidayAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.holidayAllowanceAmount, input?.holidayAllowancePercentage);
          // Save even if amount is 0, as long as component is selected
          await SalaryDetailComponent.create({
            organizationUuid: organizationsUuid,
            salaryDetailUuid: salaryDetailUuid,
            salaryComponentEarningUuid: input?.selectedHolidayAllowanceComponent,
            amount: amount,
            type: "Holiday Allowance"
          }, { transaction });
        }

        // Handle Entertainment Allowance
        if (input?.selectedEntertainmentAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.entertainmentAllowanceAmount, input?.entertainmentAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedEntertainmentAllowanceComponent,
              amount: amount,
              type: "Entertainment Allowance"
            }, { transaction });
          }
        }

        // Handle Food Coupon
        if (input?.selectedFoodCouponComponent) {
          const amount = getAmountOrPercentage(input?.foodCouponAmount, input?.foodCouponPercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedFoodCouponComponent,
              amount: amount,
              type: "Food Coupon"
            }, { transaction });
          }
        }

        // Handle Research Allowance
        if (input?.selectedResearchAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.researchAllowanceAmount, input?.researchAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedResearchAllowanceComponent,
              amount: amount,
              type: "Research Allowance"
            }, { transaction });
          }
        }

        // Handle Books And Periodicals Allowance
        if (input?.selectedBooksAndPeriodicalsAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.booksAndPeriodicalsAllowanceAmount, input?.booksAndPeriodicalsAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedBooksAndPeriodicalsAllowanceComponent,
              amount: amount,
              type: "Books And Periodicals Allowance"
            }, { transaction });
          }
        }

        // Handle Fuel Allowance
        if (input?.selectedFuelAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.fuelAllowanceAmount, input?.fuelAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedFuelAllowanceComponent,
              amount: amount,
              type: "Fuel Allowance"
            }, { transaction });
          }
        }

        // Handle Driver Allowance
        if (input?.selectedDriverAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.driverAllowanceAmount, input?.driverAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedDriverAllowanceComponent,
              amount: amount,
              type: "Driver Allowance"
            }, { transaction });
          }
        }

        // Handle Leave Travel Allowance
        if (input?.selectedLeaveTravelAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.leaveTravelAllowanceAmount, input?.leaveTravelAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedLeaveTravelAllowanceComponent,
              amount: amount,
              type: "Leave Travel Allowance"
            }, { transaction });
          }
        }

        // Handle Vehicle Maintenance Allowance
        if (input?.selectedVehicleMaintenanceAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.vehicleMaintenanceAllowanceAmount, input?.vehicleMaintenanceAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedVehicleMaintenanceAllowanceComponent,
              amount: amount,
              type: "Vehicle Maintenance Allowance"
            }, { transaction });
          }
        }

        // Handle Telephone And Internet Allowance
        if (input?.selectedTelephoneAndInternetAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.telephoneAndInternetAllowanceAmount, input?.telephoneAndInternetAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedTelephoneAndInternetAllowanceComponent,
              amount: amount,
              type: "Telephone And Internet Allowance"
            }, { transaction });
          }
        }

        // Handle Shift Allowance
        if (input?.selectedShiftAllowanceComponent) {
          const amount = getAmountOrPercentage(input?.shiftAllowanceAmount, input?.shiftAllowancePercentage);
          if (parseFloat(amount) > 0) {
            await SalaryDetailComponent.create({
              organizationUuid: organizationsUuid,
              salaryDetailUuid: salaryDetailUuid,
              salaryComponentEarningUuid: input?.selectedShiftAllowanceComponent,
              amount: amount,
              type: "Shift Allowance"
            }, { transaction });
          }
        }

        // Handle Custom Allowances (Fixed/Variable Pay only - One Time Pay is handled separately)
        if (input?.customAllowances && Object.keys(input.customAllowances).length > 0) {
          for (const [componentUuid, amount] of Object.entries(input.customAllowances)) {
            if (amount !== null && amount !== undefined && amount !== "" && !isNaN(amount)) {
              const parsedAmount = parseFloat(amount);
              if (parsedAmount > 0) {
                await SalaryDetailComponent.create({
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryComponentEarningUuid: componentUuid,
                  amount: parsedAmount.toString(),
                  type: "Custom Allowance"
                }, { transaction });
              }
            }
          }
        }

        // Handle Custom Allowances One Time Pay (like bonuses with payoutDate)
        if (input?.customAllowancesOneTime && Object.keys(input.customAllowancesOneTime).length > 0) {
          for (const [componentUuid, customAllowance] of Object.entries(input.customAllowancesOneTime)) {
            if (customAllowance.amount !== null && customAllowance.amount !== undefined && customAllowance.amount !== "" && !isNaN(customAllowance.amount)) {
              const parsedAmount = parseFloat(customAllowance.amount);
              // FIX: If amount is 0, delete existing record (if any) instead of creating with amount "0"
              if (parsedAmount === 0) {
                // Delete existing record if amount is 0
                await SalaryDetailComponent.destroy({
                  where: {
                    organizationUuid: organizationsUuid,
                    salaryDetailUuid: salaryDetailUuid,
                    salaryComponentEarningUuid: componentUuid,
                    type: "Custom Allowance"
                  },
                  transaction
                });
              } else {
                // Create/update record if amount > 0
                await SalaryDetailComponent.create({
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryComponentEarningUuid: componentUuid,
                  amount: parsedAmount.toString(),
                  type: "Custom Allowance",
                  payoutDate: customAllowance.payoutDate ? new Date(customAllowance.payoutDate) : null
                }, { transaction });
              }
            }
          }
        }

        // Handle Bonuses
        if (input?.bonuses && Object.keys(input.bonuses).length > 0) {
          for (const [componentUuid, bonus] of Object.entries(input.bonuses)) {
            if (bonus.amount !== null && bonus.amount !== undefined && bonus.amount !== "" && !isNaN(bonus.amount)) {
              const parsedAmount = parseFloat(bonus.amount);
              if (parsedAmount > 0) {
                await SalaryDetailComponent.create({
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryComponentEarningUuid: componentUuid,
                  amount: parsedAmount.toString(),
                  type: "Bonus",
                  payoutDate: bonus.payoutDate ? new Date(bonus.payoutDate) : null
                }, { transaction });
              }
            }
          }
        }

        // Handle Commissions
        if (input?.commissions && Object.keys(input.commissions).length > 0) {
          for (const [componentUuid, commission] of Object.entries(input.commissions)) {
            if (commission.amount !== null && commission.amount !== undefined && commission.amount !== "" && !isNaN(commission.amount)) {
              const parsedAmount = parseFloat(commission.amount);
              if (parsedAmount > 0) {
                await SalaryDetailComponent.create({
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryComponentEarningUuid: componentUuid,
                  amount: parsedAmount.toString(),
                  type: "Commission",
                  payoutDate: commission.payoutDate ? new Date(commission.payoutDate) : null
                }, { transaction });
              }
            }
          }
        }

        // Handle Gift Coupons
        if (input?.giftCoupons && Object.keys(input.giftCoupons).length > 0) {
          for (const [componentUuid, giftCoupon] of Object.entries(input.giftCoupons)) {
            if (giftCoupon.amount !== null && giftCoupon.amount !== undefined && giftCoupon.amount !== "" && !isNaN(giftCoupon.amount)) {
              const parsedAmount = parseFloat(giftCoupon.amount);
              if (parsedAmount > 0) {
                await SalaryDetailComponent.create({
                  organizationUuid: organizationsUuid,
                  salaryDetailUuid: salaryDetailUuid,
                  salaryComponentEarningUuid: componentUuid,
                  amount: parsedAmount.toString(),
                  type: "Gift Coupon",
                  payoutDate: giftCoupon.payoutDate ? new Date(giftCoupon.payoutDate) : null
                }, { transaction });
              }
            }
          }
        }

        // Handle Reimbursements - FIXED
        if (input?.reimbursements && Object.keys(input.reimbursements).length > 0) {
          for (const [componentUuid, amount] of Object.entries(input.reimbursements)) {
            const salaryComponentReimbursement = await SalaryComponentReimbursement.findOne({
              where: { uuid: componentUuid, organizationUuid: organizationsUuid },
              transaction
            });

            if (salaryComponentReimbursement) {
              const isFBP = salaryComponentReimbursement.includeFlexibleBenefit === true;
              const isSelected = input?.fbpSelections?.[componentUuid] === true;
              const shouldProcess = isFBP ? isSelected : true;

              if (shouldProcess && (amount === null || amount === undefined || amount === '')) {
                continue;
              }

              const parsedAmount = parseFloat(amount);
              if (isNaN(parsedAmount)) {
                continue;
              }

              if (parsedAmount <= 0) {
                continue;
              }

              await SalaryDetailComponent.create({
                organizationUuid: organizationsUuid,
                salaryDetailUuid: salaryDetailUuid,
                salaryComponentReimbursementUuid: componentUuid,
                amount: parsedAmount,
                type: "Reimbursements",
                isChecked: isFBP ? isSelected : null
              }, { transaction });
            }
          }
        }

        // Update step completion
        if (checking?.stepComplated !== undefined && checking?.stepComplated !== null) {
          checking.stepComplated = updateStepCompletion(checking.stepComplated, 2);
          await checking.save({ transaction });
        }

        // Update completion status - salary detail completed
        await ServiceEmployee.updateCompletionStatus(uuid, 'salary', true, transaction);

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
            type: input?.type,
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
              toDate: existingShift.toDate,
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
            .build();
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
            checkIn: {
              [Op.between]: [startOfDay, endOfDay]
            }
          },
          order: [["checkIn", "ASC"]],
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
          },
          {
            model: WorkLocation,
            attributes: ["uuid", "cityId", "workLocationName"]
          }
        ],
        transaction
      });

      if (!employee) {
        await transaction.rollback();
        return null;
      }

      const filterCityId = employee?.WorkLocation?.cityId || employee?.organizationDetail?.cityId;

      const eligibilityCriteria = await EligibilityCriteriaShift.findAll({
        where: {
          organizationUuid,
          [Op.or]: [
            { departmentUuid: employee.departementUuid },
            { cityId: filterCityId }
          ]
        },
        attributes: ['uuid', 'shiftUuid', 'departmentUuid', 'cityId', 'field'],
        transaction
      });

      const shiftUuids = eligibilityCriteria.map(ec => ec.shiftUuid).filter(Boolean);
      const uniqueShiftUuids = [...new Set(shiftUuids)];
      if (uniqueShiftUuids.length === 0) {
        employee.dataValues.availableShifts = [];
        await transaction.commit();
        return employee;
      }

      const shifts = await Shift.findAll({
        where: {
          uuid: { [Op.in]: uniqueShiftUuids }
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
            {
              model: EffectiveDayBreakPlan,
              as: 'effectiveDayBreakPlan',
              where: {
                uuid: null
              },
              required: false
            }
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
          // Tanggal awal dan akhir bulan untuk paymentDate
          const startDate = new Date(year, month - 1, 1);
          const endDate = new Date(year, month, 0, 23, 59, 59, 999); // Set ke akhir hari
          
          const monthData = await PayrunEmployeeSummary.findOne({
            where: {
              employeeUuid: uuid,
              organizationUuid: organizationsUuid,
              isDraft: false,
              paymentDate: {
                [Op.between]: [startDate, endDate]
              }
            },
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

        // Filter out one-time earnings that have been used in paid payruns
        // Don't show in salary detail if already used (has usedInPayrunUuid set)
        if (data && data.SalaryDetailComponents) {
          // Filter out one-time earnings that have been used in a paid payrun
          data.SalaryDetailComponents = data.SalaryDetailComponents.filter(component => {
            // If it's a one-time earning type
            if (['Bonus', 'Commission', 'Gift Coupon'].includes(component.type)) {
              const isUsed = !!component.usedInPayrunUuid;
              // Don't show if it has been used in a payrun (usedInPayrunUuid is set)
              return !isUsed;
            }
            // Show all other components
            return true;
          });
        }

        await transaction.commit();
        return data;
      }
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getPersonalDetail(organizationsUuid, uuid, type, auth) {
    const transaction = await sequelize.transaction();
    try {
      if(type == "payment-information"){
        const hasEditPermission = await MiddlewareAuth.checkPermission(
            auth.roleUuid, 
            "Payment Information", 
            "View"
          )
          if (!hasEditPermission) {
            throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to View`)
              .build()
          }
        const data = await PersonalDetailPaymentInformation.findOne({
          where: {
            employeeUuid: uuid, 
            organizationUuid: organizationsUuid 
          },
          transaction
        });
        return data;
      }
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
          attributes: ["uuid", "name", "countryId", "addressLine1", "addressLine2", "addressLine3", "stateId", "cityId", "postalCode"],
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
      
      // Generate profileImagePath dari file system (sama seperti di organization service)
      if (data?.Organization) {
        const extensions = ['.png', '.jpg', '.jpeg', '.ico'];
        let foundPath = null;
        for (const ext of extensions) {
          const checkPath = path.join(__dirname, "../../public/uploads", organizationsUuid, `profiles${ext}`);
          if (fs.existsSync(checkPath)) {
            foundPath = `/uploads/${organizationsUuid}/profiles${ext}`;
            break;
          }
        }
        data.Organization.profileImagePath = foundPath;
      }
      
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

  static async reinviteEmployee(organizationsUuid, employeeUuid, newEmail) {
    const transaction = await sequelize.transaction();
    try {
      // Find employee
      const employee = await Employee.findOne({
        where: { uuid: employeeUuid, organizationUuid: organizationsUuid },
        transaction
      });

      if (!employee) {
        throw new Throw()
          .customCode(404)
          .customMessage("Employee not found")
          .build();
      }

      // Update email and activate Employee (set status to active for login)
      await employee.update({ 
        email: newEmail,
        status: "active" 
      }, { transaction });

      // Find or create EmployeeOrganizationInvitation
      let invitation = await EmployeeOrganizationInvitation.findOne({
        where: {
          organizationUuid: organizationsUuid,
          employeeUuid: employeeUuid
        },
        transaction
      });

      if (!invitation) {
        // Create new invitation if doesn't exist
        invitation = await EmployeeOrganizationInvitation.create({
          organizationUuid: organizationsUuid,
          employeeUuid: employeeUuid,
        }, { transaction });
      }

      // Generate new password
      const code = `PaSs${generate8Chars()}${generateOtp()}#!@`;
      
      // Update password di Employee table
      // Use set() and save() to ensure beforeUpdate hook runs correctly
      employee.set('password', code);
      await employee.save({ transaction });
      
      // Check if email exists in AdditionalUser table (linked to this employee) and update password there too
      const foundAdditionalUser = await AdditionalUser.findOne({ 
        where: { 
          employeeUuid: employeeUuid,
          organizationUuid: organizationsUuid,
          status: "active" 
        }, 
        transaction 
      });
      
      if (foundAdditionalUser) {
        // Use set() and save() to ensure beforeUpdate hook runs correctly
        foundAdditionalUser.set('email', newEmail);
        foundAdditionalUser.set('password', code);
        foundAdditionalUser.set('status', 'active');
        await foundAdditionalUser.save({ transaction });
      } else {
        // Also check by email (in case employeeUuid is not set) - check all statuses
        const foundAdditionalUserByEmail = await AdditionalUser.findOne({ 
          where: { 
            email: newEmail,
            organizationUuid: organizationsUuid
          }, 
          transaction 
        });
        
        if (foundAdditionalUserByEmail) {
          // Use set() and save() to ensure beforeUpdate hook runs correctly
          foundAdditionalUserByEmail.set('email', newEmail);
          foundAdditionalUserByEmail.set('password', code);
          foundAdditionalUserByEmail.set('status', 'active');
          await foundAdditionalUserByEmail.save({ transaction });
        }
      }

      // Generate invitation link
      const organization = await Organizations.findByPk(organizationsUuid, { transaction });
      const invitationCode = sign({ uuid: invitation.uuid }, '24h', process.env.JWT_SECRET);
      const linkFormat = `${baseUrl}/invite-employee/${invitationCode}`;
      
      // Load and replace template
      const viewsPath = path.join(__dirname, '../views/inviteEmployee.html');
      let viewsTemplate = fs.readFileSync(viewsPath, 'utf-8');
      viewsTemplate = viewsTemplate.replace(/{{link}}/g, linkFormat);
      viewsTemplate = viewsTemplate.replace(/{{organizationName}}/g, organization?.name || 'the organization');
      viewsTemplate = viewsTemplate.replace(/{{password}}/g, code);
      
      // Send email
      await mailer.sendMail({
        from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
        to: newEmail,
        subject: "Tekydoct Payroll - Invite Employee",
        html: viewsTemplate
      });

      await transaction.commit();
      return "Employee invitation sent successfully";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Delete employee with validations:
   * 1. Employee stepComplated must be < 3 (incomplete profile)
   * 2. No payrun data exists (PayrunEmployeeSummary, LoanPayment, etc.)
   */
  static async deleteEmployee(employeeUuid, organizationUuid) {
    const transaction = await sequelize.transaction();
    try {
      const debugEnabled = process.env.DEBUG_DELETE_EMPLOYEE === 'true';
      const debug = (...args) => {
        if (debugEnabled) console.log(...args);
      };

      debug(`[deleteEmployee] Starting delete for employeeUuid: ${employeeUuid}`);

      // 1. Check if employee exists
      const employee = await Employee.findOne({
        where: { uuid: employeeUuid, organizationUuid },
        transaction
      });

      if (!employee) {
        throw new Throw()
          .customCode(404)
          .customMessage("Employee not found")
          .build();
      }
      debug(`[deleteEmployee] Employee found: ${employee.firstName} ${employee.lastName}, stepComplated: ${employee.stepComplated}`);

      // 2. Validation: stepComplated must be < 3
      if (employee.stepComplated >= 3) {
        throw new Throw()
          .customCode(400)
          .customMessage("Cannot delete employee with completed profile (stepComplated >= 3). Please deactivate instead.")
          .build();
      }

      // 3. Validation: Check for payrun data
      const payrunSummary = await PayrunEmployeeSummary.findOne({
        where: { employeeUuid, organizationUuid },
        transaction
      });

      if (payrunSummary) {
        throw new Throw()
          .customCode(400)
          .customMessage("Cannot delete employee with existing payrun data. Please deactivate instead.")
          .build();
      }

      // 4. Validation: Check for loan payments
      const loanPayment = await LoanPayment.findOne({
        where: { employeeUuid },
        transaction
      });

      if (loanPayment) {
        throw new Throw()
          .customCode(400)
          .customMessage("Cannot delete employee with existing loan payment records. Please deactivate instead.")
          .build();
      }

      // 5. Validation: Check for active loans
      const activeLoan = await Loan.findOne({
        where: { employeeUuid, organizationUuid },
        transaction
      });

      if (activeLoan) {
        throw new Throw()
          .customCode(400)
          .customMessage("Cannot delete employee with existing loans. Please deactivate instead.")
          .build();
      }

      // 6. Validation: Check for reimbursements
      const reimbursement = await ReimbursementEmployeePortal.findOne({
        where: { employeeUuid, organizationUuid },
        transaction
      });

      if (reimbursement) {
        throw new Throw()
          .customCode(400)
          .customMessage("Cannot delete employee with existing reimbursement records. Please deactivate instead.")
          .build();
      }

      // 7. Validation: check exit/final settlement/payrun-exit data
      const employeeExitPayrun = await EmployeeExitPayrun.findOne({
        where: { employeeUuid, organizationUuid },
        transaction
      });

      if (employeeExitPayrun) {
        throw new Throw()
          .customCode(400)
          .customMessage("Cannot delete employee with existing final settlement/exit payrun data. Please deactivate instead.")
          .build();
      }

      const exitEmployeePoi = await ExitEmployeePoi.findOne({
        where: { employeeUuid, organizationUuid },
        transaction
      });

      if (exitEmployeePoi) {
        throw new Throw()
          .customCode(400)
          .customMessage("Cannot delete employee with existing final settlement/exit POI data. Please deactivate instead.")
          .build();
      }

      debug(`[deleteEmployee] All validations passed. Starting deletion...`);

      // ===== DELETE RELATED DATA =====
      
      // 1. Delete PayRunRestriction (has employeeUuid)
      const deletedPayRunRestriction = await PayRunRestriction.destroy({
        where: { employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted PayRunRestriction: ${deletedPayRunRestriction}`);

      // 2. Delete LoanPause (via Loan - LoanPause uses loanUuid, not employeeUuid)
      const employeeLoans = await Loan.findAll({
        where: { employeeUuid, organizationUuid },
        attributes: ['uuid'],
        transaction
      });
      if (employeeLoans.length > 0) {
        const loanUuids = employeeLoans.map(l => l.uuid);
        const deletedLoanPause = await LoanPause.destroy({
          where: { loanUuid: loanUuids },
          transaction
        });
        debug(`[deleteEmployee] Deleted LoanPause: ${deletedLoanPause}`);
      }

      // 3. Delete SalaryDetailComponent (via SalaryDetail)
      const salaryDetail = await SalaryDetail.findOne({
        where: { employeeUuid, organizationUuid },
        transaction
      });

      if (salaryDetail) {
        const deletedSalaryDetailComponent = await SalaryDetailComponent.destroy({
          where: { salaryDetailUuid: salaryDetail.uuid },
          transaction
        });
        debug(`[deleteEmployee] Deleted SalaryDetailComponent: ${deletedSalaryDetailComponent}`);
        
        await SalaryDetail.destroy({
          where: { uuid: salaryDetail.uuid },
          transaction
        });
        debug(`[deleteEmployee] Deleted SalaryDetail`);
      }

      // 4. Delete SalaryDetailRevise (has employeeUuid)
      const deletedSalaryDetailRevise = await SalaryDetailRevise.destroy({
        where: { employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted SalaryDetailRevise: ${deletedSalaryDetailRevise}`);

      // 5. Delete ShiftEmployee (has employeeUuid)
      const deletedShiftEmployee = await ShiftEmployee.destroy({
        where: { employeeUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted ShiftEmployee: ${deletedShiftEmployee}`);

      // 6. Delete AttendanceEmployee (has employeeUuid)
      const deletedAttendanceEmployee = await AttendanceEmployee.destroy({
        where: { employeeUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted AttendanceEmployee: ${deletedAttendanceEmployee}`);

      // 7. Delete BreakEmployee (has employeeUuid)
      const deletedBreakEmployee = await BreakEmployee.destroy({
        where: { employeeUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted BreakEmployee: ${deletedBreakEmployee}`);

      // Extra hard-delete safety: delete any remaining employee-linked rows that can block Employee deletion
      const deletedAttendanceAndUser = await AttendanceAndUser.destroy({
        where: { employeeUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted AttendanceAndUser: ${deletedAttendanceAndUser}`);

      const deletedLeaveEmployee = await LeaveEmployee.destroy({
        where: { employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted LeaveEmployee: ${deletedLeaveEmployee}`);

      const deletedDownloadHistoryPayrun = await DownloadHistoryPayrun.destroy({
        where: { employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted DownloadHistoryPayrun: ${deletedDownloadHistoryPayrun}`);

      const deletedEmployeeRegilastion = await EmployeeRegilastion.destroy({
        where: { employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted EmployeeRegilastion: ${deletedEmployeeRegilastion}`);

      const deletedAdditionalUserInvitation = await AdditionalUserInvitation.destroy({
        where: { employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted AdditionalUserInvitation: ${deletedAdditionalUserInvitation}`);

      // Exit payrun objects (delete in case they exist but were not caught due to orgUuid mismatch)
      const deletedExitEmployeePoi = await ExitEmployeePoi.destroy({
        where: { employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted ExitEmployeePoi: ${deletedExitEmployeePoi}`);

      const deletedEmployeeExitPayrun = await EmployeeExitPayrun.destroy({
        where: { employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted EmployeeExitPayrun: ${deletedEmployeeExitPayrun}`);
      
      // 8. Get EmployeePersonalDetail first (needed for EducationDetail & WorkExperience)
      const personalDetail = await EmployeePersonalDetail.findOne({
        where: { employeeUuid },
        transaction
      });

      // 9. Delete EducationDetail & WorkExperience (uses employeePersonalDetailUuid, NOT employeeUuid)
      if (personalDetail) {
        const deletedEducationDetail = await EducationDetail.destroy({
          where: { employeePersonalDetailUuid: personalDetail.uuid },
          transaction
        });
        debug(`[deleteEmployee] Deleted EducationDetail: ${deletedEducationDetail}`);
        
        const deletedWorkExperience = await WorkExperience.destroy({
          where: { employeePersonalDetailUuid: personalDetail.uuid },
          transaction
        });
        debug(`[deleteEmployee] Deleted WorkExperience: ${deletedWorkExperience}`);
        
        // 10. Delete EmployeePersonalDetail
        await EmployeePersonalDetail.destroy({
          where: { uuid: personalDetail.uuid },
          transaction
        });
        debug(`[deleteEmployee] Deleted EmployeePersonalDetail`);
      }
      
      // 11. Delete PersonalDetailPaymentInformation (has employeeUuid)
      const deletedPaymentInfo = await PersonalDetailPaymentInformation.destroy({
        where: { employeeUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted PersonalDetailPaymentInformation: ${deletedPaymentInfo}`);
      
      // 12. Delete EmployeeCompletionStatus (has employeeUuid)
      const deletedCompletionStatus = await EmployeeCompletionStatus.destroy({
        where: { employeeUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted EmployeeCompletionStatus: ${deletedCompletionStatus}`);
      
      // 13. Delete EmployeeOrganizationInvitation (has employeeUuid)
      const deletedInvitation = await EmployeeOrganizationInvitation.destroy({
        where: { employeeUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted EmployeeOrganizationInvitation: ${deletedInvitation}`);
      
      // 14. Delete AdditionalUser (has employeeUuid)
      const deletedAdditionalUser = await AdditionalUser.destroy({
        where: { employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted AdditionalUser: ${deletedAdditionalUser}`);
      
      // NOTE: EmployeePortal does NOT have employeeUuid column - only organizationUuid
      // So we don't delete from EmployeePortal
      
      // 15. Finally, delete the Employee
      await Employee.destroy({
        where: { uuid: employeeUuid, organizationUuid },
        transaction
      });
      debug(`[deleteEmployee] Deleted Employee`);
      
      await transaction.commit();
      debug(`[deleteEmployee] Transaction committed successfully`);
      return "Employee deleted successfully";
    } catch (error) {
      await transaction.rollback();
      const debugEnabled = process.env.DEBUG_DELETE_EMPLOYEE === 'true';
      if (debugEnabled) console.log(`[deleteEmployee] Error:`, error.message);
      throw error;
    }
  }
}

module.exports = ServiceEmployee