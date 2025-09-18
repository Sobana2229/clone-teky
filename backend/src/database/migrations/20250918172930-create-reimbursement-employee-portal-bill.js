'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ReimbursementEmployeePortalBills', {
      uuid: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.UUID
      },
      salaryDetailComponentUuid: {
        type: Sequelize.UUID,
        references: {
          model: "SalaryDetailComponents",
          key: "uuid"
        }
      },
      reimbursementEmployeePortalUuid: {
        type: Sequelize.UUID,
        references: {
          model: "ReimbursementEmployeePortals",
          key: "uuid"
        }
      },
      billDate: {
        type: Sequelize.DATE
      },
      billNo: {
        type: Sequelize.STRING
      },
      billAmount: {
        type: Sequelize.DECIMAL
      },
      remarks: {
        type: Sequelize.STRING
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
    await queryInterface.dropTable('ReimbursementEmployeePortalBills');
  }
};