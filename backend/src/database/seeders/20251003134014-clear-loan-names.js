'use strict';

module.exports = {
  async up (queryInterface, Sequelize) {
    const records = await queryInterface.sequelize.query(
      'SELECT COUNT(*) as count FROM "LoanNames";',
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (parseInt(records[0].count, 10) > 0) {
      await queryInterface.bulkDelete('LoanNames', null, {});
    }
  },

  async down (queryInterface, Sequelize) {
  }
};
