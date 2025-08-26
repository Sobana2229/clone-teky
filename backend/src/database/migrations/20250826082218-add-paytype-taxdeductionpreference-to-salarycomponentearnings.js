'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryComponentEarnings', 'payType', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('SalaryComponentEarnings', 'taxDeductionPreference', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: 'subsequent'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryComponentEarnings', 'payType');
    await queryInterface.removeColumn('SalaryComponentEarnings', 'taxDeductionPreference');
  }
};
