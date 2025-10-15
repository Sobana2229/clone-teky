'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('SalaryDetailRevises', 'calculationMode', {
      type: Sequelize.ENUM('annual', 'monthly'),
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('SalaryDetailRevises', 'calculationMode');
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_SalaryDetailRevises_calculationMode";'
    );
  }
};
