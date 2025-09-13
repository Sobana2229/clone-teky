'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('CriteriaBasedEmployees', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      organizationUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Organizations",
          key: "uuid"
        }
      },
      leaveTypeUuid: {
        type: Sequelize.UUID,
        references: {
          model: 'LeaveTypes',
          key: 'uuid'
        },
      },
      field: {
        type: Sequelize.STRING,
      },
      cityId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Cities',
          key: 'id'
        },
      },
      departmentUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Departements",
          key: "uuid"
        }
      },
      designationUuid: {
        type: Sequelize.UUID,
        references: {
          model: 'Designations',
          key: 'uuid'
        },
      },
      genderValue: {
        type: Sequelize.STRING,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('CriteriaBasedEmployees');
  }
};