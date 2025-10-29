'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('AdditionalUsers', 'employeeUuid', {
      type: Sequelize.UUID,
      references: {
        model: 'Employees',
        key: 'uuid'
      },
    });
    await queryInterface.addColumn('AdditionalUserInvitations', 'employeeUuid', {
      type: Sequelize.UUID,
      references: {
        model: 'Employees',
        key: 'uuid'
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('AdditionalUsers', 'employeeUuid');
    await queryInterface.removeColumn('AdditionalUserInvitations', 'employeeUuid');
  }
};
