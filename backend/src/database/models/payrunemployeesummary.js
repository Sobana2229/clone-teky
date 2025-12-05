'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class PayrunEmployeeSummary extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      PayrunEmployeeSummary.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      PayrunEmployeeSummary.belongsTo(models.Payrun, { foreignKey: 'payrunUuid' });
      PayrunEmployeeSummary.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
    }
  }
  PayrunEmployeeSummary.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    organizationUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "organizationUuid is required" },
        isUUID: 4
      }
    },
    payrunUuid: {
      type: DataTypes.UUID,
    },
    employeeUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "employeeUuid is required" },
        isUUID: 4
      }
    },
    paidDay: DataTypes.DECIMAL,
    
    // === Monthly salary components ===
    basicMonthly: DataTypes.DECIMAL,
    hraMonthly: DataTypes.DECIMAL,
    dearnessAllowanceMonthly: DataTypes.DECIMAL,
    conveyanceAllowanceMonthly: DataTypes.DECIMAL,
    childrenEducationAllowanceMonthly: DataTypes.DECIMAL,
    hostelExpenditureAllowanceMonthly: DataTypes.DECIMAL,
    transportAllowanceMonthly: DataTypes.DECIMAL,
    helperAllowanceMonthly: DataTypes.DECIMAL,
    travellingAllowanceMonthly: DataTypes.DECIMAL,
    uniformAllowanceMonthly: DataTypes.DECIMAL,
    dailyAllowanceMonthly: DataTypes.DECIMAL,
    cityCompensatoryAllowanceMonthly: DataTypes.DECIMAL,
    overtimeAllowanceMonthly: DataTypes.DECIMAL,
    telephoneAllowanceMonthly: DataTypes.DECIMAL,
    fixedMedicalAllowanceMonthly: DataTypes.DECIMAL,
    projectAllowanceMonthly: DataTypes.DECIMAL,
    foodAllowanceMonthly: DataTypes.DECIMAL,
    holidayAllowanceMonthly: DataTypes.DECIMAL,
    entertainmentAllowanceMonthly: DataTypes.DECIMAL,
    foodCouponMonthly: DataTypes.DECIMAL,
    researchAllowanceMonthly: DataTypes.DECIMAL,
    booksAndPeriodicalsAllowanceMonthly: DataTypes.DECIMAL,
    fuelAllowanceMonthly: DataTypes.DECIMAL,
    driverAllowanceMonthly: DataTypes.DECIMAL,
    leaveTravelAllowanceMonthly: DataTypes.DECIMAL,
    vehicleMaintenanceAllowanceMonthly: DataTypes.DECIMAL,
    telephoneAndInternetAllowanceMonthly: DataTypes.DECIMAL,
    shiftAllowanceMonthly: DataTypes.DECIMAL,
    fixedAllowanceMonthly: DataTypes.DECIMAL,
    basic: DataTypes.DECIMAL,

    // === Nett ===
    netPayMonthly: DataTypes.DECIMAL,

    // benefit
    totalEmployeeMonthly: DataTypes.DECIMAL,
    totalEmployerMonthly: DataTypes.DECIMAL,
    admin: DataTypes.DECIMAL,

    // input
    bonus: DataTypes.DECIMAL,
    commission: DataTypes.DECIMAL,
    leaveEncashment: DataTypes.DECIMAL,

    grossPay: DataTypes.DECIMAL,
    deductions: DataTypes.DECIMAL,
    isDraft: DataTypes.BOOLEAN,
    paymentDate: DataTypes.DATE,

    // lopDays
    lopDays: DataTypes.INTEGER,

    // absent
    absent: DataTypes.DECIMAL,
    originalAbsent: DataTypes.DECIMAL,
    effectSpk: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    oneTimeEarningsFromSalaryDetail: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Array of one-time earnings components used in this payrun. Format: [{uuid, type, amount, payoutDate, earningName, nameInPayslip}]'
    },
  }, {
    sequelize,
    modelName: 'PayrunEmployeeSummary',
  });
  return PayrunEmployeeSummary;
};