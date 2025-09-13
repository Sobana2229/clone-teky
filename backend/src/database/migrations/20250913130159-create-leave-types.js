'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('LeaveTypes', {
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
      leaveName: {
        type: Sequelize.STRING,
      },
      code: {
        type: Sequelize.STRING,
      },
      selectType: {
        type: Sequelize.STRING,
      },
      description: {
        type: Sequelize.TEXT,
      },
      leaveAllocation: {
        type: Sequelize.STRING,
      },
      leaveDays: {
        type: Sequelize.INTEGER,
      },
      proRateBalance: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      resetLeaveBalance: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      resetFrequency: {
        type: Sequelize.STRING,
      },
      carryForwardUnused: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      maxCarryForwardDays: {
        type: Sequelize.INTEGER,
      },
      encashRemaining: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      maxEncashmentDays: {
        type: Sequelize.INTEGER,
      },
      allowNegativeBalance: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      negativeBalanceType: {
        type: Sequelize.STRING,
      },
      allowPastDates: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      pastDateLimit: {
        type: Sequelize.STRING,
      },
      pastDaysLimit: {
        type: Sequelize.INTEGER,
      },
      allowFutureDates: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      futureDateLimit: {
        type: Sequelize.STRING,
      },
      futureDaysLimit: {
        type: Sequelize.INTEGER,
      },
      applicableTo: {
        type: Sequelize.STRING,
      },
      postponeLeaveCredits: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      postponeDays: {
        type: Sequelize.INTEGER,
      },
      postponePeriod: {
        type: Sequelize.STRING,
      },
      effectiveDate: {
        type: Sequelize.DATEONLY,
      },
      hasExpiryDate: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      expiryDate: {
        type: Sequelize.DATEONLY,
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('LeaveTypes');
  }
};