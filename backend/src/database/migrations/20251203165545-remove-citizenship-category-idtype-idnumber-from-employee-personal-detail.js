'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // ✅ Remove columns from EmployeePersonalDetails table
    // These fields have been moved to Employees table:
    // - citizenshipCategory -> Employees.citizenCategory
    // - idType -> Employees.icType
    // - idNumber -> Employees.spkAccountNumber
    
    await queryInterface.removeColumn('EmployeePersonalDetails', 'citizenshipCategory');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'idType');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'idNumber');
  },

  async down(queryInterface, Sequelize) {
    // ✅ Rollback: Add columns back if migration needs to be reversed
    await queryInterface.addColumn('EmployeePersonalDetails', 'citizenshipCategory', {
      type: Sequelize.STRING,
      defaultValue: 'Local'
    });
    
    await queryInterface.addColumn('EmployeePersonalDetails', 'idType', {
      type: Sequelize.STRING,
      defaultValue: 'IC'
    });
    
    await queryInterface.addColumn('EmployeePersonalDetails', 'idNumber', {
      type: Sequelize.STRING
    });
  }
};
