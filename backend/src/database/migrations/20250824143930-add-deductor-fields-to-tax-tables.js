'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('TaxIndividuals', 'deductorName', {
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

  async down(queryInterface, Sequelize) {
    // Rollback TaxIndividuals
    const taxIndividuals = await queryInterface.describeTable('TaxIndividuals');

    if (taxIndividuals.deductorDesignation) {
      await queryInterface.removeColumn('TaxIndividuals', 'deductorDesignation');
    }
    if (taxIndividuals.isEmployee) {
      await queryInterface.removeColumn('TaxIndividuals', 'isEmployee');
    }
    if (taxIndividuals.deductorType) {
      await queryInterface.removeColumn('TaxIndividuals', 'deductorType');
    }

    // Rollback TaxCompanies
    const taxCompanies = await queryInterface.describeTable('TaxCompanies');

    if (taxCompanies.deductorDesignation) {
      await queryInterface.removeColumn('TaxCompanies', 'deductorDesignation');
    }
    if (taxCompanies.isEmployee) {
      await queryInterface.removeColumn('TaxCompanies', 'isEmployee');
    }
    if (taxCompanies.deductorType) {
      await queryInterface.removeColumn('TaxCompanies', 'deductorType');
    }
  }
};
