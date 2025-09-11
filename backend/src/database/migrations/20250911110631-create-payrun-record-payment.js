'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('PayrunRecordPayments', {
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
      payrunUuid: {
        type: Sequelize.UUID,
        references: {
          model: "Payruns",
          key: "uuid"
        }
      },
      paymentDate: {
        type: Sequelize.DATE
      },
      paidThroughAccount: {
        type: Sequelize.STRING
      },
      sendPayslipNotification: {
        type: Sequelize.BOOLEAN
      },
      countEmployees: {
        type: Sequelize.INTEGER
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
    await queryInterface.dropTable('PayrunRecordPayments');
  }
};