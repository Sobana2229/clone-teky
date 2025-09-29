'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('EmployeePersonalDetails', 'FatherName', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'differentlyAbledType', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'cityId', {
      type: Sequelize.INTEGER,
      references: {
        model: "Cities",
        key: "id"
      }
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'stateId', {
      type: Sequelize.INTEGER,
      references: {
        model: "States",
        key: "id"
      }
    });
    await queryInterface.addColumn('EmployeePersonalDetails', 'pinCode', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('EmployeePersonalDetails', 'FatherName');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'differentlyAbledType');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'cityId');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'stateId');
    await queryInterface.removeColumn('EmployeePersonalDetails', 'pinCode');
  }
};
