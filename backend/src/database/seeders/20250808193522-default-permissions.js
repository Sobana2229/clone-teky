'use strict';
const { Op } = require('sequelize');
const { v4: uuid } = require('uuid')
/** @type {import('sequelize-cli').Migration} */
const defaultPermissionsName = ["Full Access", "View", "Create", "Edit", "Delete"]
const permissions = [
  {
    path: "Admin-Portal",
    name: defaultPermissionsName,
    categoryUuid: "f1b43a9e-2c6f-4f7d-b1c8-82a04aaf5e3d"
  },
  {
    path: "Employee-Portal",
    name: defaultPermissionsName,
    categoryUuid: "3e6f14b7-df89-4a92-8e7c-0c3e5fca9b20"
  }
]
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert("Permissions",
      permissions.flatMap(permission => {
        return permission.name.map(name => {
          return {
            uuid: uuid(),
            name: name,
            path: permission.path,
            categoryUuid: permission.categoryUuid,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        })
      }) 
    )
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Permissions", {
      path: {
        [Op.in]: permissions.map(permission => permission.path)
      }
    })
  }
};
