'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Organizations', 'bankNameUuid', {
      type: Sequelize.UUID,
      references: {
        model: 'BankNames',
        key: 'uuid',
      },
    });

    await queryInterface.addColumn('Organizations', 'natureOfBusinessesUuid', {
      type: Sequelize.UUID,
      references: {
        model: 'NatureOfBusinesses',
        key: 'uuid',
      },
    });

    await queryInterface.addColumn('Organizations', 'bankAccountName', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('Organizations', 'bankAccountNumber', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('Organizations', 'website', {
      type: Sequelize.STRING,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Organizations', 'bankNameUuid');
    await queryInterface.removeColumn('Organizations', 'natureOfBusinessesUuid');
    await queryInterface.removeColumn('Organizations', 'bankAccountName');
    await queryInterface.removeColumn('Organizations', 'bankAccountNumber');
    await queryInterface.removeColumn('Organizations', 'website');
  }
};
