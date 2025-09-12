'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeColumn('EligibilityCriteriaShifts', 'countryId');
    await queryInterface.addColumn('EligibilityCriteriaShifts', 'cityId', {
      type: Sequelize.INTEGER,
      references: {
        model: 'Cities',
        key: 'id'
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('EligibilityCriteriaShifts', 'cityId');
    await queryInterface.addColumn('EligibilityCriteriaShifts', 'countryId', {
      type: Sequelize.INTEGER,
      references: {
        model: 'Countries',
        key: 'id'
      }
    });
  }
};
