if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const mailer = require('../config/nodemailer')
const { 
  User, 
  UserToken, 
  Role, 
  RegisterOtp, 
  Organizations, 
  sequelize, 
  UserOrganizations, 
  Employee, 
  WorkLocation, 
  Designation, 
  Departement, 
  EmployeePortal,
  AdditionalUser,
  Permission
} = require('../database/models')
const { generateOtp } = require('../../helper/otp')
const { Throw } = require('../../helper/response')
const ValidationUser = require('../validations/user')
const path = require('path')
const fs = require('fs')
const { verify } = require('../../helper/jwt')
const { getToken } = require('../middlewares/auth')

class ServiceAuth {
  static async login(input) {
    const transaction = await sequelize.transaction();
    try {
      const { email, password, remember } = input;

      if (!email) {
        throw new Throw()
          .customCode(400)
          .customMessage("Please enter a valid email address")
          .build();
      }

      if (email && (!password || password.trim() === '')) {
        // Check any user found with this email and active status
        const foundUser = await User.findOne({ where: { email, status: "active" }, transaction });
        const foundEmployee = await Employee.findOne({
          where: { email, status: "active" },
          include: [
            { model: WorkLocation },
            { model: Designation },
            { model: Departement },
            { model: Role, as: 'role' },
            { model: Organizations, as: 'organizationDetail' }
          ],
          transaction
        });
        const foundAdditionalUser = await AdditionalUser.findOne({ where: { email, status: "active" }, transaction });

        if (!foundUser && !foundEmployee && !foundAdditionalUser) {
          throw new Throw()
            .customCode(404)
            .customMessage("User not found")
            .build();
        }
        await transaction.commit();
        return "user found";
      }

      new ValidationUser(input)
        .withEmail()
        .withPassword()
        .withRemember()
        .build();

      // Find user in each model
      const foundUser = await User.findOne({ where: { email, status: "active" }, transaction });
      const foundEmployee = await Employee.findOne({
        where: { email, status: "active" },
        include: [
          { model: WorkLocation },
          { model: Designation },
          { model: Departement },
          { model: Role, as: 'role' },
          { model: Organizations, as: 'organizationDetail' }
        ],
        transaction
      });
      const foundAdditionalUser = await AdditionalUser.findOne({ where: { email, status: "active" }, transaction });

      if (!foundUser && !foundEmployee && !foundAdditionalUser) {
        throw new Throw()
          .customCode(400)
          .customMessage("Please check your email or password, try again.")
          .build();
      }

      let user = null;
      let userType = null;

      // ✅ Priority: Employee > AdditionalUser > User
      // Check Employee first
      if (foundEmployee) {
        const employeePasswordCorrect = foundEmployee.comparePassword(password);
        if (employeePasswordCorrect) {
          user = foundEmployee;
          userType = "Employee";
          
          // Employee portal access checks
          // ✅ Use organizationUuid directly from employee, with fallback to organizationDetail
          const organizationUuid = foundEmployee.organizationUuid || foundEmployee?.organizationDetail?.uuid;
          
          const statusEmployeePortal = await EmployeePortal.findOne({
            where: {
              organizationUuid: organizationUuid,
            },
            transaction
          });

          // ✅ Clear validation logic: Error if any of these conditions are true
          const isRoleDefault = foundEmployee?.role?.name === "DEFAULT";
          const isEmployeePortalDisabled = !foundEmployee?.isEnablePortalAccess;
          const isOrganizationPortalDisabled = !statusEmployeePortal || !statusEmployeePortal?.isEnable;
          const isEmployeeInactive = foundEmployee?.status !== "active";
          const isRoleInactive = foundEmployee?.role?.status !== "active";

          if (
            isRoleDefault ||
            isEmployeePortalDisabled ||
            isOrganizationPortalDisabled ||
            isEmployeeInactive ||
            isRoleInactive
          ) {
            // ✅ Generate specific error message based on failed condition
            let errorMessage = "Please contact your organization to enable Employee Portal access before proceeding";
            
            if (isRoleDefault) {
              errorMessage = "Your role is set to DEFAULT. Please contact your organization to assign a proper role.";
            } else if (isEmployeePortalDisabled) {
              errorMessage = "Employee Portal access is disabled for your account. Please contact your organization to enable it.";
            } else if (isOrganizationPortalDisabled) {
              errorMessage = "Employee Portal access is disabled for your organization. Please contact your organization administrator.";
            } else if (isEmployeeInactive) {
              errorMessage = "Your account is inactive. Please contact your organization to activate your account.";
            } else if (isRoleInactive) {
              errorMessage = `Your role "${foundEmployee?.role?.name || 'Unknown'}" is inactive. Please contact your organization to activate your role.`;
            }
            
            const err = new Error(errorMessage);
            err.name = "Custom";
            err.code = 400;
            throw err;
          }
        }
      }

      // Check AdditionalUser second (only if Employee not found or password wrong)
      if (foundAdditionalUser && !user) {
        const additionalUserPasswordCorrect = foundAdditionalUser.comparePassword(password);
        if (additionalUserPasswordCorrect) {
          user = foundAdditionalUser;
          userType = "AdditionalUser";
        }
      }

      // Check User last (only if Employee and AdditionalUser not found or password wrong)
      if (foundUser && !user) {
        const userPasswordCorrect = foundUser.comparePassword(password);
        if (userPasswordCorrect) {
          user = foundUser;
          userType = "User";
        }
      }

      if (!user) {
        throw new Throw()
          .customCode(400)
          .customMessage("Please check your email or password, try again.")
          .build();
      }

      const token = user.generateToken(remember);

      const checkRefreshTokenUser = await UserToken.findOne({ where: { userUuid: user.uuid }, transaction });
      if (token.refreshToken) {
        if (!checkRefreshTokenUser) {
          await UserToken.create({ userUuid: user.uuid, refresh_token: token.refreshToken }, { transaction });
        } else {
          await UserToken.update(
            { refresh_token: token.refreshToken },
            { where: { userUuid: user.uuid }, transaction }
          );
        }
      }

      await transaction.commit();
      return token;

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async logout(uuid) {
    const transaction = await sequelize.transaction();
    try {
      if(uuid) {
        await UserToken.destroy({ where: { userUuid: uuid }, transaction })
      }
      await transaction.commit();
      return true
    } catch (error) {
      await transaction.rollback();
      return false
    }
  }

  static async fetchMe(uuid) {
    const transaction = await sequelize.transaction();
    try {
      let user = await User.findByPk(uuid, {
        attributes: ['name', 'isRegisterDone', 'uuid', 'email', 'userId'],
        include: [
          {
            model: Role,
            as: "role",
            attributes: ['name'],
            where: { status: 'active' },
            required: false,
            include: [
              {
                model: Permission,
                as: "permissions",
              }
            ]
          },
          {
            model: UserOrganizations,
            as: "organization",
            attributes: ['organizationUuid'],
            include: [
              {
                model: Organizations,
                as: "organizationDetail",
                attributes: ['countryId', 'name', 'organizationId', 'uuid'],
              }
            ]
          }
        ],
        transaction
      });

      if (!user) {
        user = await Employee.findByPk(uuid, {
          attributes: { exclude: ['password', 'workLocationUuid', 'designationUuid', 'departementUuid', 'roleUuid'] },
          include: [
            { model: WorkLocation },
            { model: Designation },
            { model: Departement },
            {
              model: Role,
              as: 'role',
              where: { status: 'active' },
              required: false,
              include: [
                {
                  model: Permission,
                  as: "permissions",
                }
              ]
            },
            { model: Organizations, as: 'organizationDetail', attributes: ['countryId', 'name', 'organizationId', 'uuid'] }
          ],
          transaction
        });
      }

      if (!user) {
        user = await AdditionalUser.findByPk(uuid, {
          attributes: { exclude: ['password'], include: ['additionalUserId'] },
          include: [
            {
              model: Role,
              as: "role",
              where: { status: 'active' },
              required: false,
              include: [
                {
                  model: Permission,
                  as: "permissions",
                }
              ]
            },
            { model: Organizations, as: "organizationDetail", attributes: ['countryId', 'name', 'organizationId', 'uuid'] }
          ],
          transaction
        });
      }

      if (user) {
        // Check and update User userId
        if (user.constructor.name === 'User' && !user.userId) {
          const newUserId = User.generateUserId();
          await User.update(
            { userId: newUserId },
            { where: { uuid: user.uuid }, transaction }
          );
          user.userId = newUserId;
        }
        
        // Check and update AdditionalUser additionalUserId
        if (user.constructor.name === 'AdditionalUser' && !user.additionalUserId) {
          const newAdditionalUserId = AdditionalUser.generateAdditionalUserId();
          await AdditionalUser.update(
            { additionalUserId: newAdditionalUserId },
            { where: { uuid: user.uuid }, transaction }
          );
          user.additionalUserId = newAdditionalUserId;
        }
        
        // Check and update organizationId (independent of user type)
        if (user.organization?.organizationDetail && !user.organization.organizationDetail.organizationId) {
          const newOrganizationId = Organizations.generateOrganizationId();
          await Organizations.update(
            { organizationId: newOrganizationId },
            { where: { uuid: user.organization.organizationDetail.uuid }, transaction }
          );
          user.organization.organizationDetail.organizationId = newOrganizationId;
        }
      }
      await transaction.commit();
      return user;
    } catch (error) {
      await transaction.rollback();
      return false;
    }
  }

  static async registerOtp(input) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationUser(input)
      .withFirstName()
      .withLastName()
      .withCompanyName()
      .withPhoneNumber()
      .withPassword()
      .withEmail()
      .withType()
      .withCountry()
      .withState()
      .withAgreedToTerms()
      .build()

      const { email, type } = input
      const user = await RegisterOtp.findOne({ where: { email }, transaction })

      const otp = generateOtp();
      if(user){
        await RegisterOtp.update(
          { otp },
          { where: { email }, transaction }
        );
      }else{
        await RegisterOtp.create(
          { email, otp, type }, 
          { transaction }
        );
      }

      const viewsPath = path.join(__dirname, '../views/sendOtp.html');
      let viewsTemplate = fs.readFileSync(viewsPath, 'utf-8');
      viewsTemplate = viewsTemplate.replace('{{otp}}', otp);
      await mailer.sendMail({
        from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
        to: `${email}`,
        subject: "Tekydoct Payroll - OTP",
        html: viewsTemplate
      });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async resendOtp(input) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationUser(input)
      .withEmail()
      .build()

      const { email } = input
      const user = await RegisterOtp.findOne({ where: { email }, transaction })
      if(!user){
        throw new Throw()
        .customCode(400)
        .customMessage("User didn't request a Register OTP")
        .build()
      }

      const otp = generateOtp();
      await RegisterOtp.update(
        { otp },
        { where: { email }, transaction }
      );

      const viewsPath = path.join(__dirname, '../views/sendOtp.html');
      let viewsTemplate = fs.readFileSync(viewsPath, 'utf-8');
      viewsTemplate = viewsTemplate.replace('{{otp}}', otp);
      await mailer.sendMail({
        from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
        to: `${email}`,
        subject: "Tekydoct Payroll - OTP",
        html: viewsTemplate
      });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async forgotPassword(input, type) {
    const transaction = await sequelize.transaction();
    try {
      if(type !== "resetPassword"){
        new ValidationUser(input)
          .withEmail()
          .build()
      }

      const { email, otp, accessToken, newPassword } = input;
      if(type === "sendOtp"){
        const user = await RegisterOtp.findOne({ where: { email }, transaction })
        const otp = generateOtp();
        if(user){
          await RegisterOtp.update(
            { otp },
            { where: { email }, transaction }
          );
        }else{
          await RegisterOtp.create(
            { email, otp, type: "user" }, 
            { transaction }
          );
        }

        const viewsPath = path.join(__dirname, '../views/sendOtp.html');
        let viewsTemplate = fs.readFileSync(viewsPath, 'utf-8');
        viewsTemplate = viewsTemplate.replace('{{otp}}', otp);
        await mailer.sendMail({
          from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
          to: `${email}`,
          subject: "Tekydoct Payroll - OTP",
          html: viewsTemplate
        });

        await transaction.commit();
        return "OTP sent to email";
      } else if(type === "verifyOtp"){  
        const user = await User.findOne({
          where: { email },
          transaction
        });
        const registerOtp = await RegisterOtp.findOne({
          where: { email, type: "user" },
          transaction
        });
        if (!registerOtp) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Please request registration otp first`)
            .build();
        }
  
        const isOtpValid = registerOtp.comparePassword(otp);
        if (!isOtpValid) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Invalid OTP`)
            .build();
        }
        const token = user.generateToken(false)
        await transaction.commit();
        return token;
      } else if(type === "resetPassword"){
        const { uuid } = await verify(getToken(`Bearer ${accessToken}`));
        if (!uuid) {
          throw new Throw()
            .customCode(400)
            .customMessage(`Invalid token`)
            .build();
        }

        const user = await User.findByPk(uuid, { transaction });
        if (!user) {
          throw new Throw()
            .customCode(404)
            .customMessage(`User not found`)
            .build();
        }

        await user.update(
          { 
            password: newPassword
          },
          { 
            transaction,
          }
        );
        
        await transaction.commit();
        return "Password updated successfully";
      }
    } catch (error) {
      await transaction.rollback();
      throw error
    }
  }

  static async submitRegister(input) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationUser(input)
        .withEmail()
        .withType()
        .withPassword()
        .withCountry()
        .withState()
        .withPhoneNumber()
        .withOtp()
        .withAgreedToTerms()
        .withCompanyName()
        .build();

      const { 
        email, 
        type, 
        password, 
        country, 
        state, 
        phoneNumber, 
        otp,
        phoneCode,
        companyName
      } = input;
      const user = await User.findOne({
        where: { email },
        transaction
      });
      if (user) {
        throw new Throw()
          .customCode(400)
          .customMessage(`User with email ${email} already exist`)
          .build();
      }

      const name = email.split('@')[0];
      const registerOtp = await RegisterOtp.findOne({
        where: { email, type },
        transaction
      });
      if (!registerOtp) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Please request registration otp first`)
          .build();
      }

      const isOtpValid = registerOtp.comparePassword(otp);
      if (!isOtpValid) {
        throw new Throw()
          .customCode(400)
          .customMessage(`Invalid OTP`)
          .build();
      }

      const newUser = await User.create({
        name,
        email,
        password,
        roleUuid: "b2fa62cf-c079-4ed5-911a-8a134a27b4df",
        status: "active",
        countryId: country,
        stateId: state,
        phoneNumber,
        phoneCode,
        isRegisterDone: false,
      }, { transaction });

      const newOrganizations = await Organizations.create({
        name: companyName,
        countryId: country,
        stateId: state,
        isFinancial : false
      }, { transaction });

      await UserOrganizations.create({
        organizationUuid: newOrganizations?.uuid,
        userUuid: newUser?.uuid,
        roleUuid: "b2fa62cf-c079-4ed5-911a-8a134a27b4df",
        status: "active",
      }, { transaction });

      await registerOtp.prepareForDelete(transaction);
      await registerOtp.destroy({ transaction });

      const token = newUser.generateToken()
      const checkRefreshTokenUser = await UserToken.findOne({ where: { userUuid: newUser.uuid }, transaction })
      if (token.refreshToken) {
        if (!checkRefreshTokenUser) {
          await UserToken.create({ userUuid: newUser.uuid, refresh_token: token.refreshToken }, { transaction });
        } else {
          await UserToken.update(
            { refresh_token: token.refreshToken },
            { where: { userUuid: newUser.uuid }, transaction }
          );
        }
      }

      await transaction.commit();
      return token
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceAuth