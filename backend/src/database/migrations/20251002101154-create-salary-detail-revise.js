'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add all allowance fields to SalaryDetailRevises (remove revisedSalaryEffectiveFrom from array karena bukan allowance)
    const allowanceFields = [
      'dearnessAllowance',
      'conveyanceAllowance', 
      'childrenEducationAllowance',
      'hostelExpenditureAllowance',
      'transportAllowance',
      'helperAllowance',
      'travellingAllowance',
      'uniformAllowance',
      'dailyAllowance',
      'cityCompensatoryAllowance',
      'overtimeAllowance',
      'telephoneAllowance',
      'fixedMedicalAllowance',
      'projectAllowance',
      'foodAllowance',
      'holidayAllowance',
      'entertainmentAllowance',
      'foodCoupon',
      'researchAllowance',
      'booksAndPeriodicalsAllowance',
      'fuelAllowance',
      'driverAllowance',
      'leaveTravelAllowance',
      'vehicleMaintenanceAllowance',
      'telephoneAndInternetAllowance',
      'shiftAllowance',
      'giftCoupon'
    ];

    // Create SalaryDetailRevises table with all allowance fields
    const tableColumns = {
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
      
      // Fixed Allowance - Auto calculated
      fixedAllowanceMonthly: {
        type: Sequelize.DECIMAL,
      },
      fixedAllowanceAnnual: {
        type: Sequelize.DECIMAL,
      },
      
      // Date executed (new field)
      revisedSalaryEffectiveFrom: {
        type: Sequelize.DATE,
      },

      revisePercetage: {
        type: Sequelize.STRING,
      },

      revisionType: {
        type: Sequelize.STRING,
      },
      
      // Status tracking
      status: {
        type: Sequelize.ENUM('PENDING', 'PROCESSED', 'CANCELLED'),
        defaultValue: 'PENDING'
      },
      
      processedAt: {
        type: Sequelize.DATE,
      },
      
      // Total (remove duplicate)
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
    };

    // Add percentage, monthly, and annual columns for each allowance
    for (const field of allowanceFields) {
      tableColumns[`${field}Percentage`] = {
        type: Sequelize.DECIMAL,
      };
      tableColumns[`${field}Monthly`] = {
        type: Sequelize.DECIMAL,
      };
      tableColumns[`${field}Annual`] = {
        type: Sequelize.DECIMAL,
      };
    }

    // Create the complete table
    await queryInterface.createTable('SalaryDetailRevises', tableColumns);
  },

  async down(queryInterface, Sequelize) {
    // Drop SalaryDetailRevises table
    await queryInterface.dropTable('SalaryDetailRevises');
  }
};