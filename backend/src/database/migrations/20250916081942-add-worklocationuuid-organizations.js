'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Organizations', 'workLocationUuid', {
      type: Sequelize.UUID,
        references: {
          model: "WorkLocations",
          key: "uuid"
        }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Organizations', 'workLocationUuid');
  }
};
