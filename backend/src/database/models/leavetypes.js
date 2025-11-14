'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LeaveTypes extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LeaveTypes.hasMany(models.CriteriaBasedEmployees, {
        foreignKey: 'leaveTypeUuid',
      });

      LeaveTypes.belongsTo(models.Organizations, {
        foreignKey: 'organizationUuid', 
        as: 'organizationDetail'
      });

      LeaveTypes.hasOne(models.EffectiveDayLeaveTypesPlan, {
        foreignKey: 'leaveTypesUuid',
        as: "leaveTypePlan"
      });
    }
  }
  LeaveTypes.init({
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
    leaveName: {
      type: DataTypes.STRING,
    },
    code: {
      type: DataTypes.STRING,
    },
    selectType: {
      type: DataTypes.STRING,
    },
    description: {
      type: DataTypes.TEXT,
    },
    leaveAllocation: {
      type: DataTypes.STRING,
    },
    leaveDays: {
      type: DataTypes.INTEGER,
    },
    proRateBalance: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    resetLeaveBalance: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    resetFrequency: {
      type: DataTypes.STRING,
    },
    carryForwardUnused: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    maxCarryForwardDays: {
      type: DataTypes.INTEGER,
    },
    encashRemaining: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    maxEncashmentDays: {
      type: DataTypes.INTEGER,
    },
    allowNegativeBalance: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    negativeBalanceType: {
      type: DataTypes.STRING,
    },
    allowPastDates: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    pastDateLimit: {
      type: DataTypes.STRING,
    },
    pastDaysLimit: {
      type: DataTypes.INTEGER,
    },
    allowFutureDates: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    futureDateLimit: {
      type: DataTypes.STRING,
    },
    futureDaysLimit: {
      type: DataTypes.INTEGER,
    },
    applicableTo: {
      type: DataTypes.STRING,
    },
    postponeLeaveCredits: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    postponeDays: {
      type: DataTypes.INTEGER,
    },
    postponePeriod: {
      type: DataTypes.STRING,
    },
    hasExpiryDate: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    expiryDate: {
      type: DataTypes.DATEONLY,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
  }, {
    sequelize,
    modelName: 'LeaveTypes',
  });
  return LeaveTypes;
};