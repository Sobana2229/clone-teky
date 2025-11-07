'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('PayrunEmployeeSummaries', 'grossPay', {
      type: Sequelize.DECIMAL
    });

    await queryInterface.addColumn('PayrunEmployeeSummaries', 'netPay', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('PayrunEmployeeSummaries', 'deductions', {
      type: Sequelize.DECIMAL
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('PayrunEmployeeSummaries', 'grossPay');
    await queryInterface.removeColumn('PayrunEmployeeSummaries', 'netPay');
    await queryInterface.removeColumn('PayrunEmployeeSummaries', 'deductions');
  }
};
