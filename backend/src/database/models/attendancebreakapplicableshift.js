'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendanceBreakApplicableShift extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendanceBreakApplicableShift.belongsTo(models.Organizations, { 
        foreignKey: 'organizationUuid', 
        as: 'organizationDetail' 
      });
      
      AttendanceBreakApplicableShift.belongsTo(models.AttendanceBreak, { 
        foreignKey: 'attendanceBreakUuid',
        as: 'attendanceBreak'
      });

      AttendanceBreakApplicableShift.belongsTo(models.Shift, { foreignKey: 'shiftUuid' });
    }
  }
  AttendanceBreakApplicableShift.init({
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
    shiftUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "shiftUuid is required" },
        isUUID: 4
      }
    },
  }, {
    sequelize,
    modelName: 'AttendanceBreakApplicableShift',
  });
  return AttendanceBreakApplicableShift;
};