'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SalaryDetails', {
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
      employeeUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Employees",
          key: "uuid"
        }
      },
      
      // Annual CTC
      annualCTC: {
        type: Sequelize.DECIMAL,
      },
      
      // Basic - 50% of CTC
      basicPercentage: {
        type: Sequelize.DECIMAL,
      },
      basicMonthly: {
        type: Sequelize.DECIMAL,
      },
      basicAnnual: {
        type: Sequelize.DECIMAL,
      },
      
      // HRA - 50% of Basic  
      hraPercentage: {
        type: Sequelize.DECIMAL,
      },
      hraMonthly: {
        type: Sequelize.DECIMAL,
      },
      hraAnnual: {
        type: Sequelize.DECIMAL,
      },
      
      // Conveyance - Fixed amount
      conveyanceAmount: {
        type: Sequelize.DECIMAL,
      },
      conveyanceAnnual: {
        type: Sequelize.DECIMAL,
      },
      
      // Fixed Allowance - Auto calculated
      fixedAllowanceMonthly: {
        type: Sequelize.DECIMAL,
      },
      fixedAllowanceAnnual: {
        type: Sequelize.DECIMAL,
      },
      
      // Total
      totalMonthly: {
        type: Sequelize.DECIMAL,
      },
      totalAnnual: {
        type: Sequelize.DECIMAL,
      },
      
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('SalaryDetails');
  }
};