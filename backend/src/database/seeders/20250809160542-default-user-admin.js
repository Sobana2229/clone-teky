'use strict';
const { v4: uuid } = require('uuid');
const { encode, generate8Chars } = require('../../../helper/crypto');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert("Users", [{
      uuid: uuid(),
      email: "superAdmin@superadmin.com",
      password: encode("SuperAdmin123!"),
      otp: null,
      roleUuid: "9f5d3e2c-4b0a-4c7e-90bd-1d2e9f6c7f3a",
      status: "active",
      name: "Super Admin",
      countryId: 33,
      stateId: 1216,
      phoneNumber: '1234567',
      phoneCode: '+673',
      isRegisterDone: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }])
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Users", {
      email: "superAdmin@superadmin.com"
    })
  }
};
