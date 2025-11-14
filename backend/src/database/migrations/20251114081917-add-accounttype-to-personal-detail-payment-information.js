'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn(
      'PersonalDetailPaymentInformations',
      'accountType',
      {
        type: Sequelize.STRING,
      }
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('PersonalDetailPaymentInformations', 'accountType');
  }
};
