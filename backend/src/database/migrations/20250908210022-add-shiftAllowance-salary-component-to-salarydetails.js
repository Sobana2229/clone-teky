'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryDetails', 'shiftAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'shiftAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'shiftAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryDetails', 'shiftAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'shiftAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'shiftAllowanceAnnual');
  }
};
