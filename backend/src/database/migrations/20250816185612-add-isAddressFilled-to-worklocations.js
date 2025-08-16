'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('WorkLocations', 'isAddressFilled', {
      type: Sequelize.BOOLEAN,
    });

    await queryInterface.addColumn('WorkLocations', 'status', {
      type: Sequelize.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: "active"
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('WorkLocations', 'isAddressFilled');
    await queryInterface.removeColumn('WorkLocations', 'status');
  }
};
