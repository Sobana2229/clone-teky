'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Organizations', 'companyEmail', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'companyPhone', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'phoneCode', {
      type: Sequelize.INTEGER,
      defaultValue: 33,
    });
    await queryInterface.addColumn('Organizations', 'flagIso', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'dateFormat', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'workLocationName', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'addressDetail', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'branchName', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'accountType', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'currency', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'phoneCodeContactPerson', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'workEmailContactPerson', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'firstName', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'lastName', {
      type: Sequelize.STRING,
    });
    await queryInterface.addColumn('Organizations', 'designationUuid', {
      type: Sequelize.UUID,
        references: {
          model: "Designations",
          key: "uuid"
        }
    });
    await queryInterface.addColumn('Organizations', 'phoneContactPerson', {
      type: Sequelize.STRING,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Organizations', 'companyEmail');
    await queryInterface.removeColumn('Organizations', 'companyPhone');
    await queryInterface.removeColumn('Organizations', 'phoneCode');
    await queryInterface.removeColumn('Organizations', 'flagIso');
    await queryInterface.removeColumn('Organizations', 'dateFormat');
    await queryInterface.removeColumn('Organizations', 'workLocationName');
    await queryInterface.removeColumn('Organizations', 'addressDetail');
    await queryInterface.removeColumn('Organizations', 'branchName');
    await queryInterface.removeColumn('Organizations', 'accountType');
    await queryInterface.removeColumn('Organizations', 'currency');
    await queryInterface.removeColumn('Organizations', 'phoneCodeContactPerson');
    await queryInterface.removeColumn('Organizations', 'phoneContactPerson');
    await queryInterface.removeColumn('Organizations', 'workEmailContactPerson');
    await queryInterface.removeColumn('Organizations', 'firstName');
    await queryInterface.removeColumn('Organizations', 'lastName');
    await queryInterface.removeColumn('Organizations', 'designationUuid');
  }
};
