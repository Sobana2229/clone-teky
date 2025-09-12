'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendanceGracePeriodRule extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendanceGracePeriodRule.belongsTo(models.Organizations, { 
        foreignKey: 'organizationUuid', 
        as: 'organizationDetail' 
      });
      AttendanceGracePeriodRule.belongsTo(models.Attendance, { 
        foreignKey: 'attendanceUuid',
      });
      AttendanceGracePeriodRule.hasMany(models.AttendanceGracePeriodRuleCondition, {
        foreignKey: 'gracePeriodRuleUuid',
        as: 'gracePeriodRuleCondition'
      });
    }
  }
  AttendanceGracePeriodRule.init({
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
    attendanceUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "attendanceUuid is required" },
        isUUID: 4
      }
    },
    ruleOrder: {
      type: DataTypes.INTEGER,
    },
    deviationType: {
      type: DataTypes.ENUM('more-than', 'multiples-of'),
    },
    deviationCount: {
      type: DataTypes.INTEGER,
    },
    timePeriod: {
      type: DataTypes.ENUM('week', 'month'),
    },
    multipleValue: {
      type: DataTypes.INTEGER,
    },
    multiplePeriod: {
      type: DataTypes.ENUM('week', 'month'),
    },
    deductDays: {
      type: DataTypes.DECIMAL(),
    },
    leaveTypes: {
      type: DataTypes.JSON,
      defaultValue: []
    }
  }, {
    sequelize,
    modelName: 'AttendanceGracePeriodRule',
  });
  return AttendanceGracePeriodRule;
};
