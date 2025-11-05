'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Get category Settings
    const categorySettings = await queryInterface.sequelize.query(
      `SELECT uuid FROM "CategoryPermissions" WHERE name = 'Settings' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (!categorySettings || categorySettings.length === 0) {
      throw new Error('CategoryPermissions "Settings" tidak ditemukan');
    }

    const categoryUuid = categorySettings[0].uuid;

    // Find Leave Full Access permission dengan category Settings
    const attendanceFullAccessPermission = await queryInterface.sequelize.query(
      `SELECT uuid FROM "Permissions" 
       WHERE path = 'Leave' 
       AND name = 'Full Access' 
       AND "categoryUuid" = ?`,
      {
        replacements: [categoryUuid],
        type: Sequelize.QueryTypes.SELECT
      }
    );

    if (attendanceFullAccessPermission && attendanceFullAccessPermission.length > 0) {
      const permissionUuid = attendanceFullAccessPermission[0].uuid;

      // Update permission path dari 'Leave' menjadi 'Leave Setting'
      await queryInterface.sequelize.query(
        `UPDATE "Permissions" 
         SET path = 'Leave Setting', 
             "updatedAt" = ? 
         WHERE uuid = ?`,
        {
          replacements: [new Date(), permissionUuid],
          type: Sequelize.QueryTypes.UPDATE
        }
      );
    } else {
      throw new Error('Leave Full Access permission dengan category Settings tidak ditemukan');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Get category Settings
    const categorySettings = await queryInterface.sequelize.query(
      `SELECT uuid FROM "CategoryPermissions" WHERE name = 'Settings' LIMIT 1`,
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (!categorySettings || categorySettings.length === 0) {
      throw new Error('CategoryPermissions "Settings" tidak ditemukan');
    }

    const categoryUuid = categorySettings[0].uuid;

    // Revert permission path kembali dari 'Leave Setting' ke 'Leave'
    await queryInterface.sequelize.query(
      `UPDATE "Permissions" 
       SET path = 'Leave', 
           "updatedAt" = ? 
       WHERE path = 'Leave Setting' 
       AND name = 'Full Access'
       AND "categoryUuid" = ?`,
      {
        replacements: [new Date(), categoryUuid],
        type: Sequelize.QueryTypes.UPDATE
      }
    );
  }
};
