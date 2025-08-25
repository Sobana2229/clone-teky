'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('StatutoryComponentSpks', 'isAdminCharges', {
      type: Sequelize.BOOLEAN,
    });

    await queryInterface.addColumn('StatutoryComponentSpks', 'adminFee', {
      type: Sequelize.DECIMAL,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('StatutoryComponentSpks', 'isAdminCharges');
    await queryInterface.removeColumn('StatutoryComponentSpks', 'adminFee');
  }
};
