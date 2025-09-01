'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AttendancePolicies', {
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
      workingHoursCalculation: {
        type: Sequelize.STRING
      },
      expectedHoursMode: {
        type: Sequelize.STRING
      },
      hoursSettingMode: {
        type: Sequelize.STRING
      },
      fullDayHours: {
        type: Sequelize.TIME
      },
      halfDayHours: {
        type: Sequelize.TIME
      },
      expectedHoursPerDay: {
        type: Sequelize.TIME
      },
      allowOvertimeAndDeviation: {
        type: Sequelize.BOOLEAN
      },
      imposeMaximumHoursPerDay: {
        type: Sequelize.BOOLEAN
      },
      maxFullDayHours: {
        type: Sequelize.TIME
      },
      maxHalfDayHours: {
        type: Sequelize.TIME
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
    await queryInterface.dropTable('AttendancePolicies');
  }
};