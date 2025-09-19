'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Payruns', 'status');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Payruns_status";');
    await queryInterface.addColumn('Payruns', 'status', {
      type: Sequelize.ENUM('draft', 'paymentDue', 'paid', 'reject'),
      allowNull: false,
      defaultValue: 'draft',
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Payruns', 'status');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Payruns_status";');
    await queryInterface.addColumn('Payruns', 'status', {
      type: Sequelize.ENUM('draft', 'paymentDue', 'paid'),
      allowNull: false,
      defaultValue: 'draft',
    });
  }
};
