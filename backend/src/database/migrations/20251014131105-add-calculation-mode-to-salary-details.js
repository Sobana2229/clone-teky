'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('SalaryDetails', 'calculationMode', {
      type: Sequelize.ENUM('annual', 'monthly'),
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('SalaryDetails', 'calculationMode');
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_SalaryDetails_calculationMode";'
    );
  }
};
