if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { sequelize, SenderEmailPreference, Organizations } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const { Op } = require('sequelize');
const ValidationSenderEmailPreference = require('../validations/senderEmailPreference');
const mailer = require('../config/nodemailer');
const { sign } = require('../../helper/jwt');
const baseUrl = process.env.BASE_URL
const path = require('path')
const fs = require('fs')

class ServiceSenderEmailPreference {
  static async list(pagination, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      const { page, limit, offset } = pagination;
      const options = {
        where: { organizationUuid: organizationsUuid },
        order: [["createdAt", "DESC"]],
        transaction,
      };
      
      const totalData = await SenderEmailPreference.count({ where: options.where, transaction });
      const totalPage = Math.ceil(limit ? totalData / limit : 1);
      const data = await SenderEmailPreference.findAll({ ...options, offset, limit });

      await transaction.commit();
      return new List(data)
        .customPage(page)
        .customTotalData(totalData)
        .customTotalPage(totalPage)
        .build();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async findOne(uuid, organizationsUuid, type) {
    const transaction = await sequelize.transaction();
    try {
      const data = await SenderEmailPreference.findOne({
        where: {
          uuid: uuid,
          organizationUuid: organizationsUuid
        },
        transaction
      });
      await transaction.commit();
      return data;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async create(input, organizationsUuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationSenderEmailPreference(input)
          .withName()
          .withEmail()
          .build()

      const organization = await Organizations.findByPk(organizationsUuid, { transaction });
      const invitaion = await SenderEmailPreference.create({
        ...input,
        organizationUuid: organizationsUuid
      }, { transaction });
      
      const invitationCode = sign({ uuid: invitaion?.uuid }, '24h', process.env.JWT_SECRET)
      const linkFormat = `${baseUrl}/invite-sender-email/${invitationCode}`
      const viewsPath = path.join(__dirname, '../views/inviteSenderEmailPreference.html');
      let viewsTemplate = fs.readFileSync(viewsPath, 'utf-8');
      viewsTemplate = viewsTemplate.replace('{{link}}', linkFormat);
      viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
      viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
      await mailer.sendMail({
        from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
        to: `${input?.email}`,
        subject: "Tekydoct Payroll - Sender Email Preference",
        html: viewsTemplate
      });
      
      await transaction.commit();
      return "success create Sender Email Preference";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async invitationValidation(uuid) {
    const transaction = await sequelize.transaction();
    try {
      const sender = await SenderEmailPreference.findByPk(uuid, { transaction });

      if (!sender) {
        new Throw()
          .customCode(403)
          .customMessage("Sender Email Preference not found or no changes applied")
          .build();
      }

      await sender.update(
        { isVerified: true },
        { transaction }
      );

      await transaction.commit();
      return "Success";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async resendInvitation(organizationsUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      const organization = await Organizations.findByPk(organizationsUuid, { transaction });
      const invitaion = await SenderEmailPreference.findByPk(uuid, { transaction });

      const invitationCode = sign({ uuid: invitaion?.uuid }, '24h', process.env.JWT_SECRET)
      const linkFormat = `${baseUrl}/invite-sender-email/${invitationCode}`
      const viewsPath = path.join(__dirname, '../views/inviteSenderEmailPreference.html');
      let viewsTemplate = fs.readFileSync(viewsPath, 'utf-8');
      viewsTemplate = viewsTemplate.replace('{{link}}', linkFormat);
      viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
      viewsTemplate = viewsTemplate.replace('{{organizationName}}', organization?.name);
      await mailer.sendMail({
        from: 'Tekydoct Payroll <tekydoctPayroll@gmail.com>',
        to: `${invitaion?.email}`,
        subject: "Tekydoct Payroll - Sender Email Preference",
        html: viewsTemplate
      });
      
      await transaction.commit();
      return "Success Resend Sender Email Preference";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async update(input, organizationsUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      new ValidationSenderEmailPreference(input)
        .withName()
        .withEmail()
        .build();

      const [updatedCount] = await SenderEmailPreference.update(
        {
          ...input,
          organizationUuid: organizationsUuid
        },
        {
          where: {
            organizationUuid: organizationsUuid,
            uuid: uuid
          },
          transaction
        }
      );

      if (updatedCount === 0) {
        new Throw()
          .customCode(403)
          .customMessage("Sender Email Preference not found or no changes applied")
          .build()
      }

      await transaction.commit();
      return "success update Sender Email Preference";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async delete(organizationsUuid, uuid) {
    const transaction = await sequelize.transaction();
    try {
      await SenderEmailPreference.destroy({
        where: {
          organizationUuid: organizationsUuid,
          uuid: uuid
        },
        transaction
      });

      await transaction.commit();
      return "success delete Sender Email Preference";
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = ServiceSenderEmailPreference