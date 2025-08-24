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
    await queryInterface.addColumn('TaxIndividuals', 'deductorType', {
      type: Sequelize.ENUM('Red IC', 'Green IC', 'Purple IC', 'Yellow IC'),
      defaultValue: "Green IC"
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
    await queryInterface.addColumn('TaxCompanies', 'deductorType', {
      type: Sequelize.ENUM('Red IC', 'Green IC', 'Purple IC', 'Yellow IC'),
      defaultValue: "Green IC"
    });
  },

  async down (queryInterface, Sequelize) {
    // Remove columns di TaxIndividual
    await queryInterface.removeColumn('TaxIndividuals', 'deductorName');
    await queryInterface.removeColumn('TaxIndividuals', 'deductorFatherName');
    await queryInterface.removeColumn('TaxIndividuals', 'deductorDesignation');
    await queryInterface.removeColumn('TaxIndividuals', 'isEmployee');
    await queryInterface.removeColumn('TaxIndividuals', 'deductorType');

    // Remove columns di TaxCompany
    await queryInterface.removeColumn('TaxCompanies', 'deductorName');
    await queryInterface.removeColumn('TaxCompanies', 'deductorFatherName');
    await queryInterface.removeColumn('TaxCompanies', 'deductorDesignation');
    await queryInterface.removeColumn('TaxCompanies', 'isEmployee');
    await queryInterface.removeColumn('TaxCompanies', 'deductorType');
  }
};
