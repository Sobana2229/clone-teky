'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert("Roles", [
      {
        uuid: "b2fa62cf-c079-4ed5-911a-8a134a27b4df",
        name: "ORGANIZATION_ADMIN",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Roles", { 
      uuid: "b2fa62cf-c079-4ed5-911a-8a134a27b4df" 
    }, {});
  }
};
