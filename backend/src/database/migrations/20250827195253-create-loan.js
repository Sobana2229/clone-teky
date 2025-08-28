'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Loans', {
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
      loanNameUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "LoanNames",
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
      loanNumber: {
        type: Sequelize.STRING,
      },
      loanAmount: {
        type: Sequelize.DECIMAL(),
      },
      amountRepaid: {
        type: Sequelize.DECIMAL(),
      },
      instalmentAmount: {
        type: Sequelize.DECIMAL(),
      },
      paidOffInstalment: {
        type: Sequelize.INTEGER,
      },
      disbursementDate: {
        type: Sequelize.DATE,
      },
      deductionStartDate: {
        type: Sequelize.DATE,
      },
      reason: {
        type: Sequelize.STRING,
      },
      exemptFromPerquisite: {
        type: Sequelize.BOOLEAN,
      },
      perquisiteRate: {
        type: Sequelize.DECIMAL(),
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
    await queryInterface.dropTable('Loans');
  }
};