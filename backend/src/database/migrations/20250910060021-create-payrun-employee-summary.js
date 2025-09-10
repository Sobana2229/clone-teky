'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('PayrunEmployeeSummaries', {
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
      employeeUuid: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "Employees",
          key: "uuid"
        }
      },
      paidDay: {
        type: Sequelize.INTEGER
      },

      // === Monthly salary components ===
      basicMonthly: { type: Sequelize.DECIMAL },
      hraMonthly: { type: Sequelize.DECIMAL },
      dearnessAllowanceMonthly: { type: Sequelize.DECIMAL },
      conveyanceAllowanceMonthly: { type: Sequelize.DECIMAL },
      childrenEducationAllowanceMonthly: { type: Sequelize.DECIMAL },
      hostelExpenditureAllowanceMonthly: { type: Sequelize.DECIMAL },
      transportAllowanceMonthly: { type: Sequelize.DECIMAL },
      helperAllowanceMonthly: { type: Sequelize.DECIMAL },
      travellingAllowanceMonthly: { type: Sequelize.DECIMAL },
      uniformAllowanceMonthly: { type: Sequelize.DECIMAL },
      dailyAllowanceMonthly: { type: Sequelize.DECIMAL },
      cityCompensatoryAllowanceMonthly: { type: Sequelize.DECIMAL },
      overtimeAllowanceMonthly: { type: Sequelize.DECIMAL },
      telephoneAllowanceMonthly: { type: Sequelize.DECIMAL },
      fixedMedicalAllowanceMonthly: { type: Sequelize.DECIMAL },
      projectAllowanceMonthly: { type: Sequelize.DECIMAL },
      foodAllowanceMonthly: { type: Sequelize.DECIMAL },
      holidayAllowanceMonthly: { type: Sequelize.DECIMAL },
      entertainmentAllowanceMonthly: { type: Sequelize.DECIMAL },
      foodCouponMonthly: { type: Sequelize.DECIMAL },
      researchAllowanceMonthly: { type: Sequelize.DECIMAL },
      booksAndPeriodicalsAllowanceMonthly: { type: Sequelize.DECIMAL },
      fuelAllowanceMonthly: { type: Sequelize.DECIMAL },
      driverAllowanceMonthly: { type: Sequelize.DECIMAL },
      leaveTravelAllowanceMonthly: { type: Sequelize.DECIMAL },
      vehicleMaintenanceAllowanceMonthly: { type: Sequelize.DECIMAL },
      telephoneAndInternetAllowanceMonthly: { type: Sequelize.DECIMAL },
      shiftAllowanceMonthly: { type: Sequelize.DECIMAL },
      fixedAllowanceMonthly: { type: Sequelize.DECIMAL },

      // === Nett ===
      netPayMonthly: { type: Sequelize.DECIMAL },

      // benefit
      totalEmployeeMonthly: { type: Sequelize.DECIMAL },
      totalEmployerMonthly: { type: Sequelize.DECIMAL },
      admin: { type: Sequelize.DECIMAL },

      // input
      bonus: { type: Sequelize.DECIMAL },
      commission: { type: Sequelize.DECIMAL },
      leaveEncashment: { type: Sequelize.DECIMAL },

      // audit columns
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
    await queryInterface.dropTable('PayrunEmployeeSummaries');
  }
};
