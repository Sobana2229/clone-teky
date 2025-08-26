'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // TaxIndividuals
    await queryInterface.addColumn('TaxIndividuals', 'deductorIdNumber', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    // TaxCompanies
    await queryInterface.addColumn('TaxCompanies', 'deductorIdNumber', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down (queryInterface, Sequelize) {
    // Rollback untuk TaxIndividuals
    await queryInterface.removeColumn('TaxIndividuals', 'deductorIdNumber');

    // Rollback untuk TaxCompanies
    await queryInterface.removeColumn('TaxCompanies', 'deductorIdNumber');
  }
};
