'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('PayrunEmployeeSummaries', 'lopDays', {
      type: Sequelize.INTEGER,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('PayrunEmployeeSummaries', 'lopDays');
  }
};
