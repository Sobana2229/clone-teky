'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EmployeeRegilastionDetails', {
      uuid: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false
      },
      organizationUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'Organizations',
          key: 'uuid'
        },
      },
      employeeRegilastionUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'EmployeeRegilastions',
          key: 'uuid'
        },
      },
      actualCheckIn: {
        type: Sequelize.TIME
      },
      actualCheckOut: {
        type: Sequelize.TIME
      },
      date: {
        type: Sequelize.DATE
      },
      loggedCheckIn: {
        type: Sequelize.TIME
      },
      loggedCheckOut: {
        type: Sequelize.TIME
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
    await queryInterface.dropTable('EmployeeRegilastionDetails');
  }
};