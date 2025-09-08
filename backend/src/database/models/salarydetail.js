'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class SalaryDetail extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      SalaryDetail.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      SalaryDetail.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
      SalaryDetail.hasMany(models.SalaryDetailComponent, {
        foreignKey: "salaryDetailUuid",
      })
    }
  }
  SalaryDetail.init({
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
    employeeUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "employeeUuid is required" },
        isUUID: 4
      }
    },
    annualCTC: DataTypes.DECIMAL,
    basicPercentage: DataTypes.DECIMAL,
    basicMonthly: DataTypes.DECIMAL,
    basicAnnual: DataTypes.DECIMAL,
    hraPercentage: DataTypes.DECIMAL,
    hraMonthly: DataTypes.DECIMAL,
    hraAnnual: DataTypes.DECIMAL,
    dearnessAllowancePercentage: DataTypes.DECIMAL,
    dearnessAllowanceMonthly: DataTypes.DECIMAL,
    dearnessAllowanceAnnual: DataTypes.DECIMAL,
    conveyanceAllowancePercentage: DataTypes.DECIMAL,
    conveyanceAllowanceMonthly: DataTypes.DECIMAL,
    conveyanceAllowanceAnnual: DataTypes.DECIMAL,
    childrenEducationAllowancePercentage: DataTypes.DECIMAL,
    childrenEducationAllowanceMonthly: DataTypes.DECIMAL,
    childrenEducationAllowanceAnnual: DataTypes.DECIMAL,
    hostelExpenditureAllowancePercentage: DataTypes.DECIMAL,
    hostelExpenditureAllowanceMonthly: DataTypes.DECIMAL,
    hostelExpenditureAllowanceAnnual: DataTypes.DECIMAL,
    transportAllowancePercentage: DataTypes.DECIMAL,
    transportAllowanceMonthly: DataTypes.DECIMAL,
    transportAllowanceAnnual: DataTypes.DECIMAL,
    helperAllowancePercentage: DataTypes.DECIMAL,
    helperAllowanceMonthly: DataTypes.DECIMAL,
    helperAllowanceAnnual: DataTypes.DECIMAL,
    travellingAllowancePercentage: DataTypes.DECIMAL,
    travellingAllowanceMonthly: DataTypes.DECIMAL,
    travellingAllowanceAnnual: DataTypes.DECIMAL,
    uniformAllowancePercentage: DataTypes.DECIMAL,
    uniformAllowanceMonthly: DataTypes.DECIMAL,
    uniformAllowanceAnnual: DataTypes.DECIMAL,
    dailyAllowancePercentage: DataTypes.DECIMAL,
    dailyAllowanceMonthly: DataTypes.DECIMAL,
    dailyAllowanceAnnual: DataTypes.DECIMAL,
    cityCompensatoryAllowancePercentage: DataTypes.DECIMAL,
    cityCompensatoryAllowanceMonthly: DataTypes.DECIMAL,
    cityCompensatoryAllowanceAnnual: DataTypes.DECIMAL,
    overtimeAllowancePercentage: DataTypes.DECIMAL,
    overtimeAllowanceMonthly: DataTypes.DECIMAL,
    overtimeAllowanceAnnual: DataTypes.DECIMAL,
    telephoneAllowancePercentage: DataTypes.DECIMAL,
    telephoneAllowanceMonthly: DataTypes.DECIMAL,
    telephoneAllowanceAnnual: DataTypes.DECIMAL,
    fixedMedicalAllowancePercentage: DataTypes.DECIMAL,
    fixedMedicalAllowanceMonthly: DataTypes.DECIMAL,
    fixedMedicalAllowanceAnnual: DataTypes.DECIMAL,
    fixedAllowanceMonthly: DataTypes.DECIMAL,
    fixedAllowanceAnnual: DataTypes.DECIMAL,
    totalMonthly: DataTypes.DECIMAL,
    totalAnnual: DataTypes.DECIMAL,
  }, {
    sequelize,
    modelName: 'SalaryDetail',
  });
  return SalaryDetail;
};