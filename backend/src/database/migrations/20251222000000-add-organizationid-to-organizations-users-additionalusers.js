'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const hasColumn = async (tableName, columnName) => {
      const describes = await queryInterface.describeTable(tableName);
      return describes[columnName] !== undefined;
    };

    if (!(await hasColumn('Organizations', 'organizationId'))) {
      await queryInterface.addColumn('Organizations', 'organizationId', {
        type: Sequelize.STRING,
      });
    }

    if (!(await hasColumn('Users', 'userId'))) {
      await queryInterface.addColumn('Users', 'userId', {
        type: Sequelize.STRING,
      });
    }

    if (!(await hasColumn('AdditionalUsers', 'additionalUserId'))) {
      await queryInterface.addColumn('AdditionalUsers', 'additionalUserId', {
        type: Sequelize.STRING,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Organizations', 'organizationId');
    await queryInterface.removeColumn('Users', 'userId');
    await queryInterface.removeColumn('AdditionalUsers', 'additionalUserId');
  },
};
