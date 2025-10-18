'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Roles', 'organizationUuid', {
      type: Sequelize.UUID,
      references: {
        model: "Organizations",
        key: "uuid"
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Roles', 'organizationUuid');
  }
};
