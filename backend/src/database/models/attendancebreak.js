'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendanceBreak extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendanceBreak.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      AttendanceBreak.hasMany(models.AttendanceBreakApplicableShift, { 
        foreignKey: 'attendanceBreakUuid',
        as: 'applicableShifts'
      });
      AttendanceBreak.hasMany(models.EffectiveDayBreakPlan, { 
        foreignKey: 'attendanceBreakUuid',
        as: 'effectiveDayBreakPlans'
      });
    }
  }
  AttendanceBreak.init({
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
  }, {
    sequelize,
    modelName: 'AttendanceBreak',
  });
  return AttendanceBreak;
};