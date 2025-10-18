'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Get table definitions
    const employeePersonalDetailsTable = await queryInterface.describeTable('EmployeePersonalDetails');
    const employeesTable = await queryInterface.describeTable('Employees');
    const educationDetailsTable = await queryInterface.describeTable('EducationDetails');

    // Add columns only if they don't exist
    if (!employeePersonalDetailsTable.dateOfExit) {
      await queryInterface.addColumn('EmployeePersonalDetails', 'dateOfExit', {
        type: Sequelize.DATE,
      });
    }

    if (!employeePersonalDetailsTable.icNumber) {
      await queryInterface.addColumn('EmployeePersonalDetails', 'icNumber', {
        type: Sequelize.STRING,
      });
    }

    if (!employeePersonalDetailsTable.drivingLicense) {
      await queryInterface.addColumn('EmployeePersonalDetails', 'drivingLicense', {
        type: Sequelize.STRING,
      });
    }

    if (!employeePersonalDetailsTable.passportNumber) {
      await queryInterface.addColumn('EmployeePersonalDetails', 'passportNumber', {
        type: Sequelize.STRING,
      });
    }

    if (!employeesTable.phoneNumber2) {
      await queryInterface.addColumn('Employees', 'phoneNumber2', {
        type: Sequelize.STRING,
      });
    }

    if (!educationDetailsTable.score) {
      await queryInterface.addColumn('EducationDetails', 'score', {
        type: Sequelize.DECIMAL,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const employeePersonalDetailsTable = await queryInterface.describeTable('EmployeePersonalDetails');
    const employeesTable = await queryInterface.describeTable('Employees');
    const educationDetailsTable = await queryInterface.describeTable('EducationDetails');

    if (employeePersonalDetailsTable.dateOfExit) {
      await queryInterface.removeColumn('EmployeePersonalDetails', 'dateOfExit');
    }

    if (employeePersonalDetailsTable.icNumber) {
      await queryInterface.removeColumn('EmployeePersonalDetails', 'icNumber');
    }

    if (employeePersonalDetailsTable.drivingLicense) {
      await queryInterface.removeColumn('EmployeePersonalDetails', 'drivingLicense');
    }

    if (employeePersonalDetailsTable.passportNumber) {
      await queryInterface.removeColumn('EmployeePersonalDetails', 'passportNumber');
    }

    if (employeesTable.phoneNumber2) {
      await queryInterface.removeColumn('Employees', 'phoneNumber2');
    }

    if (educationDetailsTable.score) {
      await queryInterface.removeColumn('EducationDetails', 'score');
    }
  }
};
