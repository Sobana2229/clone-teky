'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('LoanNames', 'organizationUuid', {
      type: Sequelize.UUID,
      references: {
        model: "Organizations",
        key: "uuid"
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('LoanNames', 'organizationUuid');
  }
};
