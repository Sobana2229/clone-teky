'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AttendanceGracePeriodRuleConditions', {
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
      gracePeriodRuleUuid: {
        type: Sequelize.UUID,
        references: {
          model: "AttendanceGracePeriodRules",
          key: "uuid"
        }
      },
      conditionType: {
        type: Sequelize.ENUM('lateCheckIn', 'earlyCheckOut', 'lessWorkingHours', 'lessCoreHours'),
      },
      enabled: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      time: {
        type: Sequelize.STRING,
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
    await queryInterface.dropTable('AttendanceGracePeriodRuleConditions');
  }
};
