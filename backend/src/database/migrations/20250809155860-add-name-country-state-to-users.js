'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("Users", "name", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn("Users", "countryId", {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "Countries",
          key: "id"
        }
    });

    await queryInterface.addColumn("Users", "stateId", {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "States",
          key: "id"
        }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("Users", "name");
    await queryInterface.removeColumn("Users", "countryId");
    await queryInterface.removeColumn("Users", "stateId");
  }
};
