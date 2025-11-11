'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EffectiveDayBreakPlans', {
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
      name: {
        type: Sequelize.STRING,
      },
      color: {
        type: Sequelize.STRING,
      },
      icon: {
        type: Sequelize.STRING,
      },
      type: {
        type: Sequelize.STRING,
      },
      fromTime: {
        type: Sequelize.TIME,
      },
      toTime: {
        type: Sequelize.TIME,
      },
      isActive: {
        type: Sequelize.BOOLEAN,
      },
      attendanceBreakUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'AttendanceBreaks',
          key: 'uuid'
        },
        onDelete: 'CASCADE'
      },
      effectiveDate: {
        type: Sequelize.DATEONLY,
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
    await queryInterface.dropTable('EffectiveDayBreakPlans');
  }
};
