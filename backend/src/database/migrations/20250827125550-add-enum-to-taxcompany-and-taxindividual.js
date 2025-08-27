'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableCompany = await queryInterface.describeTable('TaxCompanies');
    if (tableCompany.deductorType) {
      await queryInterface.removeColumn('TaxCompanies', 'deductorType');
    }
    if (tableCompany.deductorIdNumber) {
      await queryInterface.removeColumn('TaxCompanies', 'deductorIdNumber');
    }

    const tableIndividual = await queryInterface.describeTable('TaxIndividuals');
    if (tableIndividual.deductorType) {
      await queryInterface.removeColumn('TaxIndividuals', 'deductorType');
    }
    if (tableIndividual.deductorIdNumber) {
      await queryInterface.removeColumn('TaxIndividuals', 'deductorIdNumber');
    }

    await queryInterface.addColumn('TaxCompanies', 'deductorType', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('TaxCompanies', 'deductorIdNumber', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('TaxIndividuals', 'deductorType', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('TaxIndividuals', 'deductorIdNumber', {
      type: Sequelize.STRING,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('TaxCompanies', 'deductorType');
    await queryInterface.removeColumn('TaxCompanies', 'deductorIdNumber');

    await queryInterface.removeColumn('TaxIndividuals', 'deductorType');
    await queryInterface.removeColumn('TaxIndividuals', 'deductorIdNumber');

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_TaxCompanies_deductorType";'
    );
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_TaxIndividuals_deductorType";'
    );
  }
};
