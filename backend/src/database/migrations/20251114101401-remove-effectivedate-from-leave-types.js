'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('LeaveTypes', 'effectiveDate');
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('LeaveTypes', 'effectiveDate', {
      type: Sequelize.DATEONLY,
      allowNull: true,
    });
  }
};
