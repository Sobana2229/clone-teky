'use strict';
const { Op } = require('sequelize');
/** @type {import('sequelize-cli').Migration} */
const categories = [
  {
    uuid: "f1b43a9e-2c6f-4f7d-b1c8-82a04aaf5e3d",
    name: "Admin-Portal"
  },
  {
    uuid: "3e6f14b7-df89-4a92-8e7c-0c3e5fca9b20",
    name: "Employee-Portal"
  },
]
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert("CategoryPermissions",
      categories.map(category => {
        return {
          uuid: category.uuid,
          name: category.name,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      })
    )
  },
  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('CategoryPermissions', {
      name: {
        [Op.in]: categories.map(category => category.name)
      }
    })
  }
};
