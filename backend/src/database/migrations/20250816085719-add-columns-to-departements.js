'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Departements', 'departmentCode', {
      type: Sequelize.STRING,
    });

    await queryInterface.addColumn('Departements', 'description', {
      type: Sequelize.STRING,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Departements', 'departmentCode');
    await queryInterface.removeColumn('Departements', 'description');
  }
};
