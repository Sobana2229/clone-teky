'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('ExitEmployeePoiDeductions', {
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
      exitEmployeePoiUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'ExitEmployeePoi',
          key: 'uuid'
        },
      },
      name: {
        type: Sequelize.STRING(),
      },
      amount: {
        type: Sequelize.DECIMAL(),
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

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('ExitEmployeePoiDeductions');
  }
};
