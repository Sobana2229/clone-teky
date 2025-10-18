'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('EmployeePersonalDetails', 'dateOfExit', {
      type: Sequelize.DATE,
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'icNumber', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'drivingLicense', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'passportNumber', {
      type: Sequelize.STRING,
    });
     await queryInterface.addColumn('Employees', 'phoneNumber2', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('EducationDetails', 'score', {
      type: Sequelize.DECIMAL,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('EmployeePersonalDetails', 'dateOfExit');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'icNumber');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'drivingLicense');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'passportNumber');
    await queryInterface.removeColumn('Employees', 'phoneNumber2');
    await queryInterface.removeColumn('EducationDetails', 'score');
  }
};
