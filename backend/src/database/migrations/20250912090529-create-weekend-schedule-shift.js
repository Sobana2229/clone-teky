'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('WeekendScheduleShifts', {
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
      shiftUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Shifts",
          key: "uuid"
        }
      },
      dayOfWeek: {
        type: Sequelize.ENUM('Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'),
      },
      weekNumber: {
        type: Sequelize.ENUM('All', '1st', '2nd', '3rd', '4th', '5th'),
      },
      scheduleType: {
        type: Sequelize.ENUM('Full Day', '1st Half', '2nd Half'),
        allowNull: true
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
    await queryInterface.addColumn('Shifts', 'halfWorkingDay', {
      type: Sequelize.BOOLEAN,
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('WeekendScheduleShifts');
    await queryInterface.removeColumn('Shifts', 'halfWorkingDay');
  }
};