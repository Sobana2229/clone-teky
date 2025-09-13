'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AttendanceBreaks', {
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
      mode: {
        type: Sequelize.STRING,
      },
      allocateBreakTime: {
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
      allowedDuration: {
        type: Sequelize.TIME,
      },
      automaticallyMarkBreaks: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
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
    await queryInterface.dropTable('AttendanceBreaks');
  }
};