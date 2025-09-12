'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AttendanceGracePeriodRules', {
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
      ruleOrder: {
        type: Sequelize.INTEGER,
      },
      deviationType: {
        type: Sequelize.ENUM('more-than', 'multiples-of'),
      },
      deviationCount: {
        type: Sequelize.INTEGER,
      },
      timePeriod: {
        type: Sequelize.ENUM('week', 'month'),
      },
      multipleValue: {
        type: Sequelize.INTEGER,
      },
      multiplePeriod: {
        type: Sequelize.ENUM('week', 'month'),
      },
      deductDays: {
        type: Sequelize.DECIMAL,
      },
      leaveTypes: {
        type: Sequelize.JSON,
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
    await queryInterface.dropTable('AttendanceGracePeriodRules');
  }
};
