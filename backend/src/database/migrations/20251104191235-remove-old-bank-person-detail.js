'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Remove bank details columns dari EmployeePersonalDetails
    await queryInterface.removeColumn('EmployeePersonalDetails', 'bankAccountHolder');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'bankName');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'bankBranch');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'accountNumber');
  },

  down: async (queryInterface, Sequelize) => {
    // Restore old bank details columns
    await queryInterface.addColumn('EmployeePersonalDetails', 'bankAccountHolder', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'bankName', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'bankBranch', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'accountNumber', {
      type: Sequelize.STRING,
    });
  }
};
