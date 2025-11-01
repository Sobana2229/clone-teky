'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // ✅ Find CategoryPermissions dengan name = "Salary Revision"
    const category = await queryInterface.sequelize.query(
      `SELECT uuid FROM "CategoryPermissions" WHERE name = 'Employee' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (!category || category.length === 0) {
      throw new Error('CategoryPermissions "Employee" tidak ditemukan');
    }

    const categoryUuid = category[0].uuid;

    // ✅ Insert hanya Create permission
    await queryInterface.bulkInsert('Permissions', [
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Salary Revision',
        categoryUuid: categoryUuid,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    // ✅ Rollback - delete permission Create dari Salary Revision
    await queryInterface.bulkDelete('Permissions', {
      path: 'Salary Revision',
      name: 'Create'
    });
  }
};
