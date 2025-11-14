'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EffectiveDayLeaveTypesPlans', {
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
      leaveTypesUuid: {
        type: Sequelize.UUID,
        references: {
          model: "LeaveTypes",
          key: "uuid"
        }
      },
      effectiveDate: {
        type: Sequelize.DATEONLY
      },
      leaveName: {
        type: Sequelize.STRING
      },
      code: {
        type: Sequelize.STRING
      },
      selectType: {
        type: Sequelize.STRING
      },
      description: {
        type: Sequelize.TEXT
      },
      leaveAllocation: {
        type: Sequelize.STRING
      },
      leaveDays: {
        type: Sequelize.INTEGER
      },
      proRateBalance: {
        type: Sequelize.BOOLEAN
      },
      resetLeaveBalance: {
        type: Sequelize.BOOLEAN
      },
      resetFrequency: {
        type: Sequelize.STRING
      },
      carryForwardUnused: {
        type: Sequelize.BOOLEAN
      },
      maxCarryForwardDays: {
        type: Sequelize.INTEGER
      },
      encashRemaining: {
        type: Sequelize.BOOLEAN
      },
      maxEncashmentDays: {
        type: Sequelize.INTEGER
      },
      allowNegativeBalance: {
        type: Sequelize.BOOLEAN
      },
      negativeBalanceType: {
        type: Sequelize.STRING
      },
      allowPastDates: {
        type: Sequelize.BOOLEAN
      },
      pastDateLimit: {
        type: Sequelize.STRING
      },
      pastDaysLimit: {
        type: Sequelize.INTEGER
      },
      allowFutureDates: {
        type: Sequelize.BOOLEAN
      },
      futureDateLimit: {
        type: Sequelize.STRING
      },
      futureDaysLimit: {
        type: Sequelize.INTEGER
      },
      applicableTo: {
        type: Sequelize.STRING
      },
      postponeLeaveCredits: {
        type: Sequelize.BOOLEAN
      },
      postponeDays: {
        type: Sequelize.INTEGER
      },
      postponePeriod: {
        type: Sequelize.STRING
      },
      hasExpiryDate: {
        type: Sequelize.BOOLEAN
      },
      expiryDate: {
        type: Sequelize.DATEONLY
      },
      isActive: {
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
    await queryInterface.dropTable('EffectiveDayLeaveTypesPlans');
  }
};