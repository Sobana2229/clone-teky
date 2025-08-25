'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EducationDetails', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      organizationUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Organizations",
          key: "uuid"
        }
      },
      employeePersonalDetailUuid: {
        type: Sequelize.UUID,
        references: {
          model: "EmployeePersonalDetails",
          key: "uuid"
        }
      },
      instituteName: {
        type: Sequelize.STRING
      },
      degreeDiploma: {
        type: Sequelize.STRING
      },
      specialization: {
        type: Sequelize.STRING
      },
      dateOfCompletion: {
        type: Sequelize.DATE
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
    await queryInterface.dropTable('EducationDetails');
  }
};