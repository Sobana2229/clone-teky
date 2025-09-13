'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendanceBreakTimeSlot extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendanceBreakTimeSlot.belongsTo(models.Organizations, { 
        foreignKey: 'organizationUuid', 
        as: 'organizationDetail' 
      });
      
      AttendanceBreakTimeSlot.belongsTo(models.AttendanceBreak, { 
        foreignKey: 'attendanceBreakUuid',
        as: 'attendanceBreak'
      });
    }
  }
  AttendanceBreakTimeSlot.init({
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
    attendanceBreakUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "attendanceBreakUuid is required" },
        isUUID: 4
      }
    },
    startTime: {
      type: DataTypes.TIME,
    },
    endTime: {
      type: DataTypes.TIME,
    }
  }, {
    sequelize,
    modelName: 'AttendanceBreakTimeSlot',
  });
  return AttendanceBreakTimeSlot;
};