'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Users', 'isRegisterDone', {
      type: Sequelize.BOOLEAN,
      allowNull: false
    });

    await queryInterface.addColumn('Organizations', 'isFinancial', {
      type: Sequelize.BOOLEAN,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Users', 'isRegisterDone');
    await queryInterface.removeColumn('Organizations', 'isFinancial');
  }
};
