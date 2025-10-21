'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('PriorPayrunDetails', {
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
      period: {
        type: Sequelize.STRING
      },
      name: {
        type: Sequelize.STRING
      },
      salaryComponentEarningUuid: {
        type: Sequelize.UUID,
        references: {
          model: "SalaryComponentEarnings",
          key: "uuid"
        }
      },
      salaryComponentReimbursementUuid: {
        type: Sequelize.UUID,
        references: {
          model: "SalaryComponentReimbursements",
          key: "uuid"
        }
      },
      savePrefs: {
        type: Sequelize.BOOLEAN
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
    await queryInterface.dropTable('PriorPayrunDetails');
  }
};