if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const mailer = require('../config/nodemailer')
const { User, UserToken, Role, RegisterOtp, Organizations, sequelize, UserOrganizations } = require('../database/models')
const { generateOtp } = require('../../helper/otp')
const { Throw } = require('../../helper/response')
const ValidationUser = require('../validations/user')
const path = require('path')
const fs = require('fs')

class ServiceAuth {
  static async login(input) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationUser(input)
        .withEmail()
        .withPassword()
        .withRemember()
        .build()

      const { email, password, remember } = input
      const user = await User.findOne({ where: { email, status: "active" }, transaction })
      if (!user) {
        throw new Throw()
          .customCode(401)
          .customMessage("Please check your email or password, try again.")
          .build()
      }

      const isPasswordCorrect = user.comparePassword(password)
      if (!isPasswordCorrect) {
        throw new Throw()
          .customCode(401)
          .customMessage("Please check your email or password, try again.")
          .build()
      }

      const token = user.generateToken(remember)
      const checkRefreshTokenUser = await UserToken.findOne({ where: { userUuid: user.uuid }, transaction })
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
      return token
    } catch (error) {
      await transaction.rollback();
      throw error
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
      const user = await User.findByPk(uuid,{
        attributes: ['name', 'isRegisterDone'],
        include: [
          {
            model: Role,
            as: "role",
            attributes: ['name'],
          },
          {
            model: UserOrganizations,
            as: "organization",
            attributes: ['organizationUuid'],
            include: [
              {
                model: Organizations,
                as: "organizationDetail",
                attributes: ['countryId', 'name'],
              },
            ]
          }
        ]
      })
      await transaction.commit();
      return user
    } catch (error) {
      await transaction.rollback();
      return false
    }
  }

  static async registerOtp(input) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationUser(input)
      .withEmail()
      .withType()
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