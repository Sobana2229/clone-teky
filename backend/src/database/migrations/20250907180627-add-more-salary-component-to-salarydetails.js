'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryDetails', 'hostelExpenditureAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'hostelExpenditureAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'hostelExpenditureAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryDetails', 'hostelExpenditureAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'hostelExpenditureAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'hostelExpenditureAllowanceAnnual');
  }
};
