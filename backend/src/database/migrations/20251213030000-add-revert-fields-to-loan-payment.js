'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('LoanPayments', 'isReverted', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false
    });
    await queryInterface.addColumn('LoanPayments', 'revertedAt', {
      type: Sequelize.DATE,
      allowNull: true
    });
    await queryInterface.addColumn('LoanPayments', 'revertedBy', {
      type: Sequelize.UUID,
      allowNull: true
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('LoanPayments', 'isReverted');
    await queryInterface.removeColumn('LoanPayments', 'revertedAt');
    await queryInterface.removeColumn('LoanPayments', 'revertedBy');
  }
};
