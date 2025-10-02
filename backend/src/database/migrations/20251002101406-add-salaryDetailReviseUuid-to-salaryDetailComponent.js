'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryDetailComponents', 'salaryDetailReviseUuid', {
      type: Sequelize.UUID,
      references: {
        model: "SalaryDetailRevises",
        key: "uuid"
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryDetailComponents', 'salaryDetailReviseUuid');
  }
};
