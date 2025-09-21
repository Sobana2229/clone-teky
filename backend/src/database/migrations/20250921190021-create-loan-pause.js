'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('LoanPauses', {
      uuid: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false
      },
      organizationUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'Organizations',
          key: 'uuid'
        },
      },
      loanUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'Loans',
          key: 'uuid'
        },
      },
      pauseInstalment: {
        type: Sequelize.ENUM('immediately', 'scheduled'),
      },
      pauseDate: {
        type: Sequelize.STRING,
      },
      resumeDate: {
        type: Sequelize.STRING,
      },
      reason: {
        type: Sequelize.STRING,
      },
      status: {
        type: Sequelize.ENUM('pending', 'active', 'completed', 'cancelled'),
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
    await queryInterface.dropTable('LoanPauses');
  }
};