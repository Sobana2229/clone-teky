'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Loans', 'status', {
      type: Sequelize.ENUM('open', 'closed'),
      defaultValue: 'open',
      allowNull: false
    });

    // Update existing loans: set status to 'closed' if fully paid
    await queryInterface.sequelize.query(`
      UPDATE "Loans" 
      SET "status" = 'closed' 
      WHERE "loanAmount" - "amountRepaid" <= 0
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Loans', 'status');
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS "enum_Loans_status";`);
  }
};
