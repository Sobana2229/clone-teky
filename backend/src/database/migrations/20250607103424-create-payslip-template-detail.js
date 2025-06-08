'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('PayslipTemplateDetails', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      name: {
        type: Sequelize.STRING
      },
      show_pan: {
        type: Sequelize.BOOLEAN
      },
      show_ytd_values: {
        type: Sequelize.BOOLEAN
      },
      show_bank_account_number: {
        type: Sequelize.BOOLEAN
      },
      show_work_location: {
        type: Sequelize.BOOLEAN
      },
      show_department: {
        type: Sequelize.BOOLEAN
      },
      show_designation: {
        type: Sequelize.BOOLEAN
      },
      show_benefits_summary: {
        type: Sequelize.BOOLEAN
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
    await queryInterface.dropTable('PayslipTemplateDetails');
  }
};