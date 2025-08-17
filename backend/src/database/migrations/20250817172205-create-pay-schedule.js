'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('PaySchedules', {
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
      orgWorkingDays: {
        type: Sequelize.INTEGER
      },
      payDate: {
        type: Sequelize.DATE
      },
      payDay: {
        type: Sequelize.INTEGER
      },
      payOn: {
        type: Sequelize.STRING
      },
      salaryCalculation: {
        type: Sequelize.STRING
      },
      startMonth: {
        type: Sequelize.STRING
      },
      workDays: {
        type: Sequelize.JSON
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
    await queryInterface.dropTable('PaySchedules');
  }
};