'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('PayrunEmployeeSummaries', 'oneTimeEarningsFromSalaryDetail', {
      type: Sequelize.JSON,
      allowNull: true,
      comment: 'Array of one-time earnings components used in this payrun. Format: [{uuid, type, amount, payoutDate, earningName, nameInPayslip}]'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('PayrunEmployeeSummaries', 'oneTimeEarningsFromSalaryDetail');
  }
};

