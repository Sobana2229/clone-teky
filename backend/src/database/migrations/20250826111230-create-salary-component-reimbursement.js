'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('SalaryComponentReimbursements', {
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
      reimbursementTypeUuid: {
        type: Sequelize.UUID,
        references: {
          model: "ReimbursementTypes",
          key: "uuid"
        }
      },
      nameInPayslip: {
        type: Sequelize.STRING
      },
      includeFlexibleBenefit: {
        type: Sequelize.BOOLEAN
      },
      restrictFBPOverride: {
        type: Sequelize.BOOLEAN
      },
      isCarryForward: {
        type: Sequelize.BOOLEAN
      },
      amount: {
        type: Sequelize.DECIMAL
      },
      markAsActive: {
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
    await queryInterface.dropTable('SalaryComponentReimbursements');
  }
};