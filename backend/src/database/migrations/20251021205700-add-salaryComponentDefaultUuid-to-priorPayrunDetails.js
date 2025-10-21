'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('PriorPayrunDetails', 'salaryComponentDefaultUuid', {
      type: Sequelize.UUID,
      references: {
        model: "SalaryComponentEarnings",
        key: "uuid"
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('PriorPayrunDetails', 'salaryComponentDefaultUuid');
  }
};
