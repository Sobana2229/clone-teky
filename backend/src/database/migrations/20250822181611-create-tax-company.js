'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('TaxCompanies', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      rocNumber: {
        type: Sequelize.STRING
      },
      incorporationDate: {
        type: Sequelize.DATE
      },
      tapAccountNo: {
        type: Sequelize.STRING
      },
      scpAccountNo: {
        type: Sequelize.STRING
      },
      taxPaymentFrequency: {
        type: Sequelize.STRING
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
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('TaxCompanies');
  }
};