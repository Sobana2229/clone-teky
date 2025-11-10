'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('BreakEmployees', 'type', {
      type: Sequelize.ENUM('paid', 'unpaid'),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('BreakEmployees', 'type');
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_BreakEmployees_type";'
    );
  }
};
