'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EffectiveDayAttendancePlans', {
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
      attendanceUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Attendances",
          key: "uuid"
        }
      },
      settingsName: {
        type: Sequelize.STRING
      },
      applicableTo: {
        type: Sequelize.STRING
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
      maxHoursPerDay: {
        type: Sequelize.TIME
      },
      roundOff: {
        type: Sequelize.BOOLEAN
      },
      roundOffFirstCheckIn: {
        type: Sequelize.INTEGER
      },
      roundOffLastCheckOut: {
        type: Sequelize.INTEGER
      },
      roundOffWorkedHours: {
        type: Sequelize.INTEGER
      },
      gracePeriodPolicy: {
        type: Sequelize.BOOLEAN
      },
      regularizationPolicy: {
        type: Sequelize.STRING
      },
      regularizationDaysLimit: {
        type: Sequelize.DECIMAL
      },
      restrictRegularizationDays: {
        type: Sequelize.BOOLEAN
      },
      maxRegularizationDaysPerMonth: {
        type: Sequelize.DECIMAL
      },
      effectiveDate: {
        type: Sequelize.DATEONLY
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
    await queryInterface.dropTable('EffectiveDayAttendancePlans');
  }
};