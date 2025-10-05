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

  async down(queryInterface, Sequelize) {
    // Rollback untuk TaxIndividuals
    const taxIndividuals = await queryInterface.describeTable('TaxIndividuals');
    if (taxIndividuals.deductorIdNumber) {
      await queryInterface.removeColumn('TaxIndividuals', 'deductorIdNumber');
    }

    // Rollback untuk TaxCompanies
    const taxCompanies = await queryInterface.describeTable('TaxCompanies');
    if (taxCompanies.deductorIdNumber) {
      await queryInterface.removeColumn('TaxCompanies', 'deductorIdNumber');
    }
  }
};
