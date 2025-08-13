'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Employees', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      firstName: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      middleName: {
        type: Sequelize.STRING,
      },
      lastName: {
        type: Sequelize.STRING,
      },
      joinDate: {
        allowNull: false,
        type: Sequelize.DATE
      },
      phoneNumber: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      gender: {
        type: Sequelize.ENUM('male', 'female', 'other'),
        allowNull: false,
        defaultValue: "other"
      },
      workLocationUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "WorkLocations",
          key: "uuid"
        }
      },
      designationUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Designations",
          key: "uuid"
        }
      },
      departementUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Departements",
          key: "uuid"
        }
      },
      isEnablePortalAccess: {
        type: Sequelize.BOOLEAN
      },
      status: {
        type: Sequelize.ENUM('active', 'inactive'),
        allowNull: false,
        defaultValue: "active"
      },
      employeeId: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      password: {
        type: Sequelize.STRING,
        allowNull: false
      },
      roleUuid: {
        allowNull: false,
        type: Sequelize.UUID,
        references: {
          model: "Roles",
          key: "uuid"
        }
      },
      organizationUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Organizations",
          key: "uuid"
        }
      },
      stepComplated: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Employees');
  }
};