'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const email = "superAdmin@superadmin.com";
    const user = await queryInterface.sequelize.query(
      `SELECT uuid FROM "Users" WHERE email = :email LIMIT 1;`,
      {
        replacements: { email },
        type: Sequelize.QueryTypes.SELECT
      }
    );

    if (user.length > 0) {
      await queryInterface.bulkUpdate(
        "Users",
        {
          name: "Super Admin",
          country: "Brunei Darussalam",
          state: "Brunei-Muara",
          updatedAt: new Date()
        },
        { uuid: user[0].uuid }
      );
    } else {
      console.log(`User dengan email ${email} tidak ditemukan, skip update`);
    }
  },

  async down (queryInterface, Sequelize) {
    const email = "superAdmin@superadmin.com";
    const user = await queryInterface.sequelize.query(
      `SELECT uuid FROM "Users" WHERE email = :email LIMIT 1;`,
      {
        replacements: { email },
        type: Sequelize.QueryTypes.SELECT
      }
    );

    if (user.length > 0) {
      await queryInterface.bulkUpdate(
        "Users",
        {
          name: null,
          country: null,
          state: null,
          updatedAt: new Date()
        },
        { uuid: user[0].uuid }
      );
    }
  }
};
