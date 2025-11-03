'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Get category dulu
    const category = await queryInterface.sequelize.query(
      `SELECT uuid FROM "CategoryPermissions" WHERE name = 'Documents' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (!category || category.length === 0) {
      throw new Error('CategoryPermissions "Documents" tidak ditemukan');
    }

    const categoryUuid = category[0].uuid;

    // Delete permission Create dari Reimbursements
    const permission = await queryInterface.sequelize.query(
      `SELECT uuid FROM "Permissions" WHERE path = 'Reimbursements' AND name = 'Create' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (permission && permission.length > 0) {
      const permissionUuid = permission[0].uuid;

      // Delete dari RolePermissions dulu
      await queryInterface.bulkDelete('RolePermissions', {
        permissionUuid: permissionUuid
      });

      // Delete dari Permissions
      await queryInterface.bulkDelete('Permissions', {
        path: 'Reimbursements',
        name: 'Create'
      });
    }

    // Add permission Create ke Document
    await queryInterface.bulkInsert('Permissions', [
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Document',
        categoryUuid: categoryUuid,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    // Get category
    const category = await queryInterface.sequelize.query(
      `SELECT uuid FROM "CategoryPermissions" WHERE name = 'Documents' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (!category || category.length === 0) {
      throw new Error('CategoryPermissions "Documents" tidak ditemukan');
    }

    const categoryUuid = category[0].uuid;

    // Delete permission Create dari Document
    const documentPermission = await queryInterface.sequelize.query(
      `SELECT uuid FROM "Permissions" WHERE path = 'Document' AND name = 'Create' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (documentPermission && documentPermission.length > 0) {
      const permissionUuid = documentPermission[0].uuid;

      // Delete dari RolePermissions dulu
      await queryInterface.bulkDelete('RolePermissions', {
        permissionUuid: permissionUuid
      });

      // Delete dari Permissions
      await queryInterface.bulkDelete('Permissions', {
        path: 'Document',
        name: 'Create'
      });
    }

    // Create balik permission Create ke Reimbursements
    await queryInterface.bulkInsert('Permissions', [
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Reimbursements',
        categoryUuid: categoryUuid,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  }
};
