'use strict';
const { User, UserOrganizations, SenderEmailPreference } = require("../models");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const users = await User.findAll({
        where: {
          status: "active",
          isRegisterDone: true
        },
        include: [
          {
            model: UserOrganizations,
            as: "organization",
            attributes: ["organizationUuid"]
          }
        ],
        transaction
      });

      for (const user of users) {
        if (!user.organization) continue;
        const exists = await SenderEmailPreference.findOne({
          where: {
            name: user.name,
            email: user.email,
            organizationUuid: user.organization.organizationUuid,
            isPrimary: true,
            isVerified: true
          },
          transaction
        });

        if (!exists) {
          await SenderEmailPreference.create({
            name: user.name,
            email: user.email,
            organizationUuid: user.organization.organizationUuid,
            isPrimary: true,
            isVerified: true
          }, { transaction });
        }
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down (queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const users = await User.findAll({
        where: {
          status: "active",
          isRegisterDone: true
        },
        include: [
          {
            model: UserOrganizations,
            as: "organization",
            attributes: ["organizationUuid"]
          }
        ],
        transaction
      });

      for (const user of users) {
        if (!user.organization) continue;

        await SenderEmailPreference.destroy({
          where: {
            name: user.name,
            email: user.email,
            organizationUuid: user.organization.organizationUuid,
            isPrimary: true,
            isVerified: true
          },
          transaction
        });
      }

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
};