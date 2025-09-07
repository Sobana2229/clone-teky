'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryDetails', 'dearnessAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'dearnessAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'dearnessAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.removeColumn('SalaryDetails', 'conveyanceAmount');
    await queryInterface.removeColumn('SalaryDetails', 'conveyanceAnnual');
    await queryInterface.addColumn('SalaryDetails', 'conveyanceAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'conveyanceAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'conveyanceAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryDetails', 'childrenEducationAllowancePercentage', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'childrenEducationAllowanceMonthly', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'childrenEducationAllowanceAnnual', {
      type: Sequelize.DECIMAL,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryDetails', 'dearnessAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'dearnessAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'dearnessAllowanceAnnual');

    await queryInterface.addColumn('SalaryDetails', 'conveyanceAmount', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('SalaryDetails', 'conveyanceAnnual', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.removeColumn('SalaryDetails', 'conveyanceAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'conveyanceAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'conveyanceAllowanceAnnual');

    await queryInterface.removeColumn('SalaryDetails', 'childrenEducationAllowancePercentage');
    await queryInterface.removeColumn('SalaryDetails', 'childrenEducationAllowanceMonthly');
    await queryInterface.removeColumn('SalaryDetails', 'childrenEducationAllowanceAnnual');
  }
};
