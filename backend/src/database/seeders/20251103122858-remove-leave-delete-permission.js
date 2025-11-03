'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // ✅ Delete permission Delete dari Leave
    await queryInterface.bulkDelete('Permissions', {
      path: 'Leave',
      name: 'Delete'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // ✅ Rollback - create balik permission Delete ke Leave
    const category = await queryInterface.sequelize.query(
      `SELECT uuid FROM "CategoryPermissions" WHERE name = 'Employee' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (!category || category.length === 0) {
      throw new Error('CategoryPermissions "Employee" tidak ditemukan');
    }

    const categoryUuid = category[0].uuid;

    await queryInterface.bulkInsert('Permissions', [
      {
        uuid: uuidv4(),
        name: 'Delete',
        path: 'Leave',
        categoryUuid: categoryUuid,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  }
};