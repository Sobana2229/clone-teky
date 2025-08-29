'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Attendances', {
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
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      imposeMaximumHoursPerDay: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      maxHoursPerDay: {
        type: Sequelize.TIME
      },
      roundOff: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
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
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Attendances');
  }
};