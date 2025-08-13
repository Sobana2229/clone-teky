'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const {
        Industry,
        Organizations,
        Role,
        User,
        UserOrganizations
      } = require('../models');

      const industry = await Industry.findOne({
        where: { name: "Manufacturing" },
        transaction
      });

      const newIndustry = await Organizations.create({
        uuid: "4c1a8e90-4f2b-41a0-88b7-4e3f873f7f1a",
        addressLine1: "example address 1",
        addressLine2: "example address 2",
        addressLine3: "example address 3",
        countryId: 33,
        cityId: 67373,
        isFinancial: "yes",
        industryUuid: industry?.uuid || null,
        name: "super admin COPS",
        postalCode: "22113322",
        stateId: 1216,
        createdAt: new Date(),
        updatedAt: new Date()
      }, { transaction });

      const findRole = await Role.findOne({
        where: { name: "SUPER_ADMIN" },
        transaction
      });

      const findUser = await User.findOne({
        where: { roleUuid: findRole?.uuid },
        transaction
      });

      await UserOrganizations.create({
        organizationUuid: newIndustry?.uuid,
        userUuid: findUser?.uuid,
        roleUuid: findRole?.uuid,
        status: "active"
      }, { transaction });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

 async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.bulkDelete("UserOrganizations", {
        organizationUuid: "4c1a8e90-4f2b-41a0-88b7-4e3f873f7f1a"
      }, { transaction });

      await queryInterface.bulkDelete("Organizations", {
        uuid: "4c1a8e90-4f2b-41a0-88b7-4e3f873f7f1a"
      }, { transaction });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
};
