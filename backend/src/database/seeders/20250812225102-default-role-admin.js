'use strict';

const { Op } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert("Roles", [
      {
        uuid: "44b7a8ff-4c74-4f38-8efb-f60f1538b4fd",
        name: "DEFAULT",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: "d04703f6-7012-4234-9499-8befa9e01043",
        name: "STANDARD_EMPLOYEE",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Roles", {
      uuid: {
        [Op.in]: [
          "44b7a8ff-4c74-4f38-8efb-f60f1538b4fd",
          "d04703f6-7012-4234-9499-8befa9e01043"
        ]
      }
    }, {});
  }
};