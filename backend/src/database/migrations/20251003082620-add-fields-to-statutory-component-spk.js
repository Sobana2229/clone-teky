'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('StatutoryComponentSpks', 'proRateRestrictedPF', {
      type: Sequelize.BOOLEAN,
    });

    await queryInterface.addColumn('StatutoryComponentSpks', 'considerAllComponents', {
      type: Sequelize.BOOLEAN,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('StatutoryComponentSpks', 'proRateRestrictedPF');
    await queryInterface.removeColumn('StatutoryComponentSpks', 'considerAllComponents');
  }
};
