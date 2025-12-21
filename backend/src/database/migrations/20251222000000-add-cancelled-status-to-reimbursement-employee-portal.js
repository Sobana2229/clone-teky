'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TYPE "enum_ReimbursementEmployeePortals_status" ADD VALUE IF NOT EXISTS 'cancelled';
    `);
  },

  async down(queryInterface, Sequelize) {
    // Note: PostgreSQL doesn't support removing values from ENUM types easily
    // This is intentionally left as a no-op for safety
  }
};
