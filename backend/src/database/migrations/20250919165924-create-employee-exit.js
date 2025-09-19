'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EmployeeExitPayruns', {
       uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      organizationUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Organizations",
          key: "uuid"
        }
      },
      employeeUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Employees",
          key: "uuid"
        }
      },
      lastWorkingDay: {
        type: Sequelize.DATE
      },
      reasonForExit: {
        type: Sequelize.STRING
      },
      finalPaySchedule: {
        type: Sequelize.STRING
      },
      finalSettlementDate: {
        type: Sequelize.DATE
      },
      personalEmail: {
        type: Sequelize.STRING
      },
      notes: {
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
    await queryInterface.dropTable('EmployeeExitPayruns');
  }
};