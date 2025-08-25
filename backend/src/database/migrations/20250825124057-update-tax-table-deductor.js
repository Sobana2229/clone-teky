'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // TaxIndividuals
    await queryInterface.removeColumn('TaxIndividuals', 'deductorFatherName');
    await queryInterface.addColumn('TaxIndividuals', 'deductorIdNumber', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    // TaxCompanies
    await queryInterface.removeColumn('TaxCompanies', 'deductorFatherName');
    await queryInterface.addColumn('TaxCompanies', 'deductorIdNumber', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down (queryInterface, Sequelize) {
    // Rollback untuk TaxIndividuals
    await queryInterface.removeColumn('TaxIndividuals', 'deductorIdNumber');
    await queryInterface.addColumn('TaxIndividuals', 'deductorFatherName', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Rollback untuk TaxCompanies
    await queryInterface.removeColumn('TaxCompanies', 'deductorIdNumber');
    await queryInterface.addColumn('TaxCompanies', 'deductorFatherName', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  }
};
