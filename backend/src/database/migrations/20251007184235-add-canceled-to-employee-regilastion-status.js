'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableName = 'EmployeeRegilastions';
    const columnName = 'status';
    await queryInterface.sequelize.query(`
      ALTER TYPE "enum_${tableName}_${columnName}" ADD VALUE IF NOT EXISTS 'canceled';
    `);
  },
};
