'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class SalaryComponentEarning extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      SalaryComponentEarning.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
    }
  }
  SalaryComponentEarning.init({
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
    earningType: DataTypes.STRING,
    earningName: DataTypes.STRING,
    nameInPayslip: DataTypes.STRING,
    calculationType: DataTypes.STRING,
    amount: DataTypes.DECIMAL,
    isActive: DataTypes.BOOLEAN,
    isSchedule: DataTypes.BOOLEAN,
    isSalaryStructure: DataTypes.BOOLEAN,
    isTaxable: DataTypes.BOOLEAN,
    isProRataBasis: DataTypes.BOOLEAN,
    considerSpk: DataTypes.BOOLEAN,
    spkContribution: DataTypes.STRING,
    showInPayslip: DataTypes.BOOLEAN,
    payType: DataTypes.STRING,
    taxDeductionPreference: DataTypes.STRING,
    maxAmount: DataTypes.DECIMAL,
    isFBPComponent: DataTypes.BOOLEAN,
    restrictFBPOverride: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'SalaryComponentEarning',
  });
  return SalaryComponentEarning;
};