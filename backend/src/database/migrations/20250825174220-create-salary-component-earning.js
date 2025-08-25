'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SalaryComponentEarnings', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      organizationUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Organizations",
          key: "uuid"
        }
      },
      earningType: {
        type: Sequelize.STRING
      },
      earningName: {
        type: Sequelize.STRING
      },
      nameInPayslip: {
        type: Sequelize.STRING
      },
      calculationType: {
        type: Sequelize.STRING
      },
      amount: {
        type: Sequelize.DECIMAL
      },
      isActive: {
        type: Sequelize.BOOLEAN
      },
      isSalaryStructure: {
        type: Sequelize.BOOLEAN
      },
      isTaxable: {
        type: Sequelize.BOOLEAN
      },
      isProRataBasis: {
        type: Sequelize.BOOLEAN
      },
      considerSpk: {
        type: Sequelize.BOOLEAN
      },
      spkContribution: {
        type: Sequelize.STRING
      },
      showInPayslip: {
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
    await queryInterface.dropTable('SalaryComponentEarnings');
  }
};