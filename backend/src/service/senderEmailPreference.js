if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { sequelize, SenderEmailPreference } = require('../database/models')
const { Throw, List } = require('../../helper/response');
const { Op } = require('sequelize');
const ValidationSenderEmailPreference = require('../validations/senderEmailPreference');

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

      await SenderEmailPreference.create({
        ...input,
        organizationUuid: organizationsUuid
      }, { transaction });
      
      await transaction.commit();
      return "success create Sender Email Preference";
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