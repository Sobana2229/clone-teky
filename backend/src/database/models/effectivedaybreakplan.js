'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EffectiveDayBreakPlan extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      EffectiveDayBreakPlan.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      EffectiveDayBreakPlan.belongsTo(models.AttendanceBreak, { 
        foreignKey: 'attendanceBreakUuid',
        as: 'attendanceBreak'
      });
    }
  }
  EffectiveDayBreakPlan.init({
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
    name: DataTypes.STRING,
    color: DataTypes.STRING,
    icon: DataTypes.STRING,
    type: DataTypes.STRING,
    fromTime: DataTypes.TIME,
    toTime: DataTypes.TIME,    
    isActive: DataTypes.BOOLEAN,

    // schduler
    attendanceBreakUuid: {
      type: DataTypes.UUID,
    },
    effectiveDate: DataTypes.DATEONLY,
  }, {
    sequelize,
    modelName: 'EffectiveDayBreakPlan',
  });
  return EffectiveDayBreakPlan;
};