'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('CriteriaBasedEmployees', 'shiftUuid', {
      type: Sequelize.UUID,
      references: {
        model: "Shifts",
        key: "uuid"
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('CriteriaBasedEmployees', 'shiftUuid');
  }
};
