'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryComponentEarnings', 'maxAmount', {
      type: Sequelize.DECIMAL,
    });

    await queryInterface.addColumn('SalaryComponentEarnings', 'isFBPComponent', {
      type: Sequelize.BOOLEAN,
    });

    await queryInterface.addColumn('SalaryComponentEarnings', 'restrictFBPOverride', {
      type: Sequelize.BOOLEAN,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryComponentEarnings', 'maxAmount');
    await queryInterface.removeColumn('SalaryComponentEarnings', 'isFBPComponent');
    await queryInterface.removeColumn('SalaryComponentEarnings', 'restrictFBPOverride');
  }
};
