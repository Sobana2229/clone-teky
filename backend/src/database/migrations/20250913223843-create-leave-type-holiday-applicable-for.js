'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('LeaveTypeHolidayApplicableFors', {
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
      leaveTypeHolidayUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'LeaveTypeHolidays',
          key: 'uuid'
        },
      },
      field: {
        type: Sequelize.STRING,
      },
      cityId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Cities',
          key: 'id'
        },
      },
      shiftUuid: {
        type: Sequelize.UUID,
        references: {
          model: 'Shifts',
          key: 'uuid'
        },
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
    await queryInterface.dropTable('LeaveTypeHolidayApplicableFors');
  }
};