'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Get category Employee
    const categoryEmployee = await queryInterface.sequelize.query(
      `SELECT uuid FROM "CategoryPermissions" WHERE name = 'Employee' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (!categoryEmployee || categoryEmployee.length === 0) {
      throw new Error('CategoryPermissions "Employee" tidak ditemukan');
    }

    const categoryUuid = categoryEmployee[0].uuid;

    // 1. Remove Attendance Delete
    const attendanceDeletePermission = await queryInterface.sequelize.query(
      `SELECT uuid FROM "Permissions" WHERE path = 'Attendance' AND name = 'Delete' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (attendanceDeletePermission && attendanceDeletePermission.length > 0) {
      const permissionUuid = attendanceDeletePermission[0].uuid;

      // Delete dari RolePermissions dulu
      await queryInterface.bulkDelete('RolePermissions', {
        permissionUuid: permissionUuid
      });

      // Delete dari Permissions
      await queryInterface.bulkDelete('Permissions', {
        path: 'Attendance',
        name: 'Delete'
      });
    }

    // 2. Add Attendance Edit
    await queryInterface.bulkInsert('Permissions', [
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Attendance',
        categoryUuid: categoryUuid,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);

    // 3. Add Payment Information Create
    await queryInterface.bulkInsert('Permissions', [
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Payment Information',
        categoryUuid: categoryUuid,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    // Get category Employee
    const categoryEmployee = await queryInterface.sequelize.query(
      `SELECT uuid FROM "CategoryPermissions" WHERE name = 'Employee' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (!categoryEmployee || categoryEmployee.length === 0) {
      throw new Error('CategoryPermissions "Employee" tidak ditemukan');
    }

    const categoryUuid = categoryEmployee[0].uuid;

    // Remove Attendance Edit
    const attendanceEditPermission = await queryInterface.sequelize.query(
      `SELECT uuid FROM "Permissions" WHERE path = 'Attendance' AND name = 'Edit' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (attendanceEditPermission && attendanceEditPermission.length > 0) {
      const permissionUuid = attendanceEditPermission[0].uuid;

      await queryInterface.bulkDelete('RolePermissions', {
        permissionUuid: permissionUuid
      });

      await queryInterface.bulkDelete('Permissions', {
        path: 'Attendance',
        name: 'Edit'
      });
    }

    // Remove Payment Information Create
    const paymentInfoCreatePermission = await queryInterface.sequelize.query(
      `SELECT uuid FROM "Permissions" WHERE path = 'Payment Information' AND name = 'Create' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (paymentInfoCreatePermission && paymentInfoCreatePermission.length > 0) {
      const permissionUuid = paymentInfoCreatePermission[0].uuid;

      await queryInterface.bulkDelete('RolePermissions', {
        permissionUuid: permissionUuid
      });

      await queryInterface.bulkDelete('Permissions', {
        path: 'Payment Information',
        name: 'Create'
      });
    }

    // Restore Attendance Delete
    await queryInterface.bulkInsert('Permissions', [
      {
        uuid: uuidv4(),
        name: 'Delete',
        path: 'Attendance',
        categoryUuid: categoryUuid,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  }
};