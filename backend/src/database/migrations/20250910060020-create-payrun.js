'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Payruns', {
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
      status: {
        type: Sequelize.ENUM('draft', 'paymentDue', 'paid'),
        allowNull: false,
        defaultValue: 'draft'
      },
      type: {
        type: Sequelize.STRING
      },
      paymentDate: {
        type: Sequelize.DATE
      },
      detail: {
        type: Sequelize.STRING
      },
      numberEmployees: {
        type: Sequelize.INTEGER
      },
      taxes: {
        type: Sequelize.DECIMAL
      },
      benefit: {
        type: Sequelize.DECIMAL
      },
      deduction: {
        type: Sequelize.DECIMAL
      },
      payrollCost: {
        type: Sequelize.DECIMAL
      },
      totalNetPay: {
        type: Sequelize.DECIMAL
      },
      postJournalEntries: {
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
    await queryInterface.dropTable('Payruns');
  }
};