'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ReimbursementEmployeePortals', {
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
      employeeUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Employees",
          key: "uuid"
        }
      },
      claimDate: {
        type: Sequelize.DATE
      },
      claimNumber: {
        type: Sequelize.STRING
      },
      status: {
        type: Sequelize.ENUM('approve', 'submitted', 'reject', 'draft', 'recalled'),
      },
      totalAmount: {
        type: Sequelize.DECIMAL
      },
      approvedAmount: {
        type: Sequelize.DECIMAL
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
    await queryInterface.dropTable('ReimbursementEmployeePortals');
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_ReimbursementEmployeePortals_status";'
    );
  }
};