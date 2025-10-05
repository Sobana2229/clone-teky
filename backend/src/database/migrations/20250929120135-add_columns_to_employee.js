'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Employees', 'citizenCategory', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Employees', 'icType', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Employees', 'isStatutoryComponents', {
      type: Sequelize.BOOLEAN,
    });
    await queryInterface.addColumn('Employees', 'spkAccountNumber', {
      type: Sequelize.STRING,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Employees', 'citizenCategory');
    await queryInterface.removeColumn('Employees', 'icType');
    await queryInterface.removeColumn('Employees', 'isStatutoryComponents');
    await queryInterface.removeColumn('Employees', 'spkAccountNumber');
  }
};
