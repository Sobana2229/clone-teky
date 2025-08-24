'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('StatutoryComponentSpks', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      tapNumber: {
        type: Sequelize.STRING
      },
      scpNumber: {
        type: Sequelize.STRING
      },
      deductionCycle: {
        type: Sequelize.STRING
      },
      organizationUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Organizations",
          key: "uuid"
        }
      },
      isEnable: {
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
    await queryInterface.dropTable('StatutoryComponentSpks');
  }
};