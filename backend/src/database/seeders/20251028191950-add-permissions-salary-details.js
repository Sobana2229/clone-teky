'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // ✅ DISABLE foreign key constraint (PostgreSQL)
    await queryInterface.sequelize.query('SET session_replication_role = replica');

    const categories = [
      { oldId: '11111111-1111-1111-1111-111111111111', name: 'Employee' },
      { oldId: '22222222-2222-2222-2222-222222222222', name: 'Payroll Run' },
      { oldId: '33333333-3333-3333-3333-333333333333', name: 'Loan' },
      { oldId: '44444444-4444-4444-4444-444444444444', name: 'Approvals' },
      { oldId: '55555555-5555-5555-5555-555555555555', name: 'Settings' },
      { oldId: '66666666-6666-6666-6666-666666666666', name: 'Preferences' },
      { oldId: '77777777-7777-7777-7777-777777777777', name: 'Report' },
      { oldId: '88888888-8888-8888-8888-888888888888', name: 'Documents' }
    ];

    try {
      for (const category of categories) {
        const newUuid = uuidv4();
        
        // Update Permissions
        await queryInterface.bulkUpdate(
          'Permissions',
          { categoryUuid: newUuid },
          { categoryUuid: category.oldId }
        );

        // Update CategoryPermission
        await queryInterface.bulkUpdate(
          'CategoryPermissions',
          { uuid: newUuid },
          { uuid: category.oldId }
        );
      }

      // Tambah permission "Create" untuk Salary Details
      const employeeCategory = await queryInterface.sequelize.query(`
        SELECT uuid FROM "CategoryPermissions" WHERE name = 'Employee' LIMIT 1
      `);
      const employeeUuid = employeeCategory[0][0].uuid;

      await queryInterface.bulkInsert('Permissions', [
        {
          uuid: uuidv4(),
          name: 'Create',
          path: 'Salary Details',
          categoryUuid: employeeUuid,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]);
    } finally {
      // ✅ RE-ENABLE foreign key constraint (PostgreSQL)
      await queryInterface.sequelize.query('SET session_replication_role = DEFAULT');
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query('SET session_replication_role = replica');
    
    try {
      await queryInterface.sequelize.query(`
        DELETE FROM "Permissions"
        WHERE name = 'Create' AND path = 'Salary Details'
      `);
    } finally {
      await queryInterface.sequelize.query('SET session_replication_role = DEFAULT');
    }
  }
};
