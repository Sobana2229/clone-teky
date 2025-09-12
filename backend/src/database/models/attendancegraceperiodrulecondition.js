'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendanceGracePeriodRuleCondition extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendanceGracePeriodRuleCondition.belongsTo(models.Organizations, { 
        foreignKey: 'organizationUuid', 
        as: 'organizationDetail' 
      });
      AttendanceGracePeriodRuleCondition.belongsTo(models.AttendanceGracePeriodRule, {
        foreignKey: 'gracePeriodRuleUuid',
        as: 'rule'
      });
    }
  }
  AttendanceGracePeriodRuleCondition.init({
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
    gracePeriodRuleUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "gracePeriodRuleUuid is required" },
        isUUID: 4
      }
    },
    conditionType: {
      type: DataTypes.ENUM('lateCheckIn', 'earlyCheckOut', 'lessWorkingHours', 'lessCoreHours'),
    },
    enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    time: {
      type: DataTypes.STRING,
    }
  }, {
    sequelize,
    modelName: 'AttendanceGracePeriodRuleCondition',
  });
  return AttendanceGracePeriodRuleCondition;
};