'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "Loans" DROP CONSTRAINT IF EXISTS "Loans_loanNameUuid_fkey";
    `);
    
    const tables = await queryInterface.sequelize.getQueryInterface().showAllTables();
    if (tables.includes('Loans')) {
      await queryInterface.bulkDelete('Loans', null, { truncate: true, cascade: true });
    }
    if (tables.includes('LoanNames')) {
      await queryInterface.bulkDelete('LoanNames', null, { truncate: true, cascade: true });
    }

    await queryInterface.sequelize.query(`DROP TABLE IF EXISTS "LoanNames";`);
    
    await queryInterface.createTable('LoanNames', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      name: {
        type: Sequelize.STRING
      },
      perquisiteRate: {
        type: Sequelize.DECIMAL
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "Loans" DROP CONSTRAINT IF EXISTS "Loans_loanNameUuid_fkey";
    `);
    await queryInterface.sequelize.query(`DROP TABLE IF EXISTS "LoanNames";`);
  }
};