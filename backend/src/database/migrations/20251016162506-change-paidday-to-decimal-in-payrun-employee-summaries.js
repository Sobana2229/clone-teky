'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('PayrunEmployeeSummaries', 'paidDay', {
      type: Sequelize.DECIMAL(),
      defaultValue: 0
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('PayrunEmployeeSummaries', 'paidDay', {
      type: Sequelize.INTEGER,
      defaultValue: 0
    });
  }
};
