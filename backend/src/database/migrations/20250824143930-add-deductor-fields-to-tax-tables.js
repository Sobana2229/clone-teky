'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('TaxIndividuals', 'deductorName', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('TaxIndividuals', 'deductorFatherName', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('TaxIndividuals', 'deductorDesignation', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('TaxIndividuals', 'isEmployee', {
      type: Sequelize.BOOLEAN,
    });

    // Tambah kolom di TaxCompany
    await queryInterface.addColumn('TaxCompanies', 'deductorName', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('TaxCompanies', 'deductorFatherName', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('TaxCompanies', 'deductorDesignation', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('TaxCompanies', 'isEmployee', {
      type: Sequelize.BOOLEAN,
    });
  },

  async down (queryInterface, Sequelize) {
    // Remove columns di TaxIndividual
    await queryInterface.removeColumn('TaxIndividuals', 'deductorName');
    await queryInterface.removeColumn('TaxIndividuals', 'deductorFatherName');
    await queryInterface.removeColumn('TaxIndividuals', 'deductorDesignation');
    await queryInterface.removeColumn('TaxIndividuals', 'isEmployee');

    // Remove columns di TaxCompany
    await queryInterface.removeColumn('TaxCompanies', 'deductorName');
    await queryInterface.removeColumn('TaxCompanies', 'deductorFatherName');
    await queryInterface.removeColumn('TaxCompanies', 'deductorDesignation');
    await queryInterface.removeColumn('TaxCompanies', 'isEmployee');
  }
};
