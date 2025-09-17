'use strict';

const { v4: uuidv4 } = require("uuid");

module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('LoanNames', [
      {
        uuid: uuidv4(),
        name: 'Employee Loan',
        perquisiteRate: 5.0,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Salary Advance',
        perquisiteRate: 0.0,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('LoanNames', null, {});
  }
};
