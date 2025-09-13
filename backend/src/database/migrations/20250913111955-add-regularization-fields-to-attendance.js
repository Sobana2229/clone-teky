'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Attendances', 'regularizationPolicy', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Attendances', 'regularizationDaysLimit', {
      type: Sequelize.DECIMAL,
    });
    await queryInterface.addColumn('Attendances', 'restrictRegularizationDays', {
      type: Sequelize.BOOLEAN,
    });
    await queryInterface.addColumn('Attendances', 'maxRegularizationDaysPerMonth', {
      type: Sequelize.DECIMAL,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Attendances', 'regularizationPolicy');
    await queryInterface.removeColumn('Attendances', 'regularizationDaysLimit');
    await queryInterface.removeColumn('Attendances', 'restrictRegularizationDays');
    await queryInterface.removeColumn('Attendances', 'maxRegularizationDaysPerMonth');
  }
};
