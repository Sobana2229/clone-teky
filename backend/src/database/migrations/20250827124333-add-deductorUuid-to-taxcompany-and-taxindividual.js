'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('TaxCompanies', 'deductorUuid', {
      type: Sequelize.UUID,
      references: {
        model: 'Employees',
        key: 'uuid'
      },
    });
    await queryInterface.addColumn('TaxIndividuals', 'deductorUuid', {
      type: Sequelize.UUID,
      references: {
        model: 'Employees',
        key: 'uuid'
      },
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('TaxCompanies', 'deductorUuid');
    await queryInterface.removeColumn('TaxIndividuals', 'deductorUuid');
  }
};
