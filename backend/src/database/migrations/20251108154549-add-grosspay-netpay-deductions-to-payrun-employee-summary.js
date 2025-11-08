'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // await queryInterface.addColumn('PayrunEmployeeSummaries', 'grossPay', {
    //   type: Sequelize.DECIMAL
    // });

    // await queryInterface.addColumn('PayrunEmployeeSummaries', 'deductions', {
    //   type: Sequelize.DECIMAL
    // });

    // await queryInterface.addColumn('PayrunEmployeeSummaries', 'isDraft', {
    //   type: Sequelize.BOOLEAN
    // });

    // await queryInterface.addColumn('PayrunEmployeeSummaries', 'paymentDate', {
    //   type: Sequelize.DATE
    // });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('PayrunEmployeeSummaries', 'grossPay');
    await queryInterface.removeColumn('PayrunEmployeeSummaries', 'deductions');
    await queryInterface.removeColumn('PayrunEmployeeSummaries', 'isDraft');
    await queryInterface.removeColumn('PayrunEmployeeSummaries', 'paymentDate');
  }
};