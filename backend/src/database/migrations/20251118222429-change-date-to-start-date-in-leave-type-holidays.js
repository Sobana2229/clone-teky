'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.renameColumn('LeaveTypeHolidays', 'date', 'startDate');
    await queryInterface.addColumn('LeaveTypeHolidays', 'endDate', {
      type: Sequelize.DATE,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('LeaveTypeHolidays', 'endDate');
    await queryInterface.renameColumn('LeaveTypeHolidays', 'startDate', 'date');
  }
};
