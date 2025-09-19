'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('ExitEmployeePoi', {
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
      employeeUuid: {
        type: Sequelize.UUID,
        references: {
          model: 'Employees',
          key: 'uuid'
        },
      },
      employeeExitPayrunUuid: {
        type: Sequelize.UUID,
        references: {
          model: 'EmployeeExitPayruns',
          key: 'uuid'
        },
      },
      bonus: {
        type: Sequelize.DECIMAL(),
      },
      commission: {
        type: Sequelize.DECIMAL(),
      },
      augustBasic: {
        type: Sequelize.DECIMAL(),
      },
      houseRACorrection: {
        type: Sequelize.DECIMAL(),
      },
      transportCarAllowance: {
        type: Sequelize.DECIMAL(),
      },
      lunchAllowance: {
        type: Sequelize.DECIMAL(),
      },
      leaveEncashment: {
        type: Sequelize.DECIMAL(),
      },
      gratuity: {
        type: Sequelize.DECIMAL(),
      },
      noticePayHold: {
        type: Sequelize.BOOLEAN,
      },
      noticePayType: {
        type: Sequelize.ENUM('payable', 'receivable'),
      },
      status: {
        type: Sequelize.ENUM('draft', 'paymentDue', 'paid', 'reject'),
      },
      payableAmount: {
        type: Sequelize.DECIMAL(),
      },
      receivableAmount: {
        type: Sequelize.DECIMAL(),
      },
      finalSettlementNotes: {
        type: Sequelize.TEXT,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('ExitEmployeePoi');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_ExitEmployeePoi_noticePayType";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_ExitEmployeePoi_status";');
  }
};
