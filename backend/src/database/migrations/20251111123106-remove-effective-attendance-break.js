'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn('AttendanceBreaks', 'effectiveDate');
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addColumn('AttendanceBreaks', 'effectiveDate', {
      type: Sequelize.DATE,
    });
  }
};
