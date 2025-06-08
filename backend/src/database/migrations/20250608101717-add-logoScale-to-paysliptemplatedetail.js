'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('PayslipTemplateDetails', 'logo_scale', {
      type: Sequelize.STRING,
      allowNull: true, // kalau kamu gak wajibin isinya
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('PayslipTemplateDetails', 'logo_scale');
  }
};
