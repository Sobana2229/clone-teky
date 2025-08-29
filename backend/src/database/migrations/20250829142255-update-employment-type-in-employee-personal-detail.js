'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeColumn('EmployeePersonalDetails', 'employmentType');
    await queryInterface.addColumn('EmployeePersonalDetails', 'employmentTypeUuid', {
      type: Sequelize.UUID,
      references: {
        model: 'EmploymentTypes',
        key: 'uuid'
      },
      allowNull: true
    });

    const [results] = await queryInterface.sequelize.query(`
      SELECT uuid FROM "EmploymentTypes" WHERE name = 'Permanent' LIMIT 1;
    `);

    if (results.length > 0) {
      const permanentUuid = results[0].uuid;
      await queryInterface.sequelize.query(`
        UPDATE "EmployeePersonalDetails"
        SET "employmentTypeUuid" = '${permanentUuid}'
        WHERE "employmentTypeUuid" IS NULL;
      `);
    }

    await queryInterface.changeColumn('EmployeePersonalDetails', 'employmentTypeUuid', {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'EmploymentTypes',
        key: 'uuid'
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('EmployeePersonalDetails', 'employmentTypeUuid');

    await queryInterface.addColumn('EmployeePersonalDetails', 'employmentType', {
      type: Sequelize.STRING,
      defaultValue: 'Permanent'
    });
  }
};
