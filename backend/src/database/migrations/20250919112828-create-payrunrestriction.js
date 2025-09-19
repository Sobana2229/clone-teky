'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('PayRunRestrictions', 'payrunUuid', {
      type: Sequelize.UUID,
      references: {
        model: "Payruns",
        key: "uuid"
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('PayRunRestrictions', 'payrunUuid');
  }
};
