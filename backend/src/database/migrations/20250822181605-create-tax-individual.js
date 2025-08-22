'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('TaxIndividuals', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      ieNumber: {
        type: Sequelize.STRING
      },
      registerDate: {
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
      individualEmployerName: {
        type: Sequelize.STRING
      },
      rocNumber: {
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
    await queryInterface.dropTable('TaxIndividuals');
  }
};