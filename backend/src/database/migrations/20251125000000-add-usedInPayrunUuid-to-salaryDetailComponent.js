'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('SalaryDetailComponents', 'usedInPayrunUuid', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'Payruns',
        key: 'uuid'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('SalaryDetailComponents', 'usedInPayrunUuid');
  }
};

