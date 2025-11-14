'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EffectiveDayLeaveTypesPlan extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      EffectiveDayLeaveTypesPlan.belongsTo(models.LeaveTypes, {
        foreignKey: 'leaveTypesUuid',
        as: "leaveTypePlan"
      });

      EffectiveDayLeaveTypesPlan.belongsTo(models.Organizations, {
        foreignKey: 'organizationUuid', 
        as: 'organizationDetail'
      });
    }
  }
  EffectiveDayLeaveTypesPlan.init({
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
    leaveName: DataTypes.STRING,
    code: DataTypes.STRING,
    selectType: DataTypes.STRING,
    description: DataTypes.TEXT,
    leaveAllocation: DataTypes.STRING,
    leaveDays: DataTypes.INTEGER,
    proRateBalance: DataTypes.BOOLEAN,
    resetLeaveBalance: DataTypes.BOOLEAN,
    resetFrequency: DataTypes.STRING,
    carryForwardUnused: DataTypes.BOOLEAN,
    maxCarryForwardDays: DataTypes.INTEGER,
    encashRemaining: DataTypes.BOOLEAN,
    maxEncashmentDays: DataTypes.INTEGER,
    allowNegativeBalance: DataTypes.BOOLEAN,
    negativeBalanceType: DataTypes.STRING,
    allowPastDates: DataTypes.BOOLEAN,
    pastDateLimit: DataTypes.STRING,
    pastDaysLimit: DataTypes.INTEGER,
    allowFutureDates: DataTypes.BOOLEAN,
    futureDateLimit: DataTypes.STRING,
    futureDaysLimit: DataTypes.INTEGER,
    applicableTo: DataTypes.STRING,
    postponeLeaveCredits: DataTypes.BOOLEAN,
    postponeDays: DataTypes.INTEGER,
    postponePeriod: DataTypes.STRING,
    hasExpiryDate: DataTypes.BOOLEAN,
    expiryDate: DataTypes.DATEONLY,
    isActive: DataTypes.BOOLEAN,

    // scheduler
    leaveTypesUuid: DataTypes.UUID,
    effectiveDate: DataTypes.DATEONLY,
  }, {
    sequelize,
    modelName: 'EffectiveDayLeaveTypesPlan',
  });
  return EffectiveDayLeaveTypesPlan;
};