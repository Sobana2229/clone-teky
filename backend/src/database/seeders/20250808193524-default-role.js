'use strict';

const ADMIN_ROLE_NAME = require('../../constants/role');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert("Roles", [{
      uuid: "9f5d3e2c-4b0a-4c7e-90bd-1d2e9f6c7f3a",
      name: ADMIN_ROLE_NAME,
      createdAt: new Date(),
      updatedAt: new Date()
    }])
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Roles", {
      name: ADMIN_ROLE_NAME
    })
  }
};
