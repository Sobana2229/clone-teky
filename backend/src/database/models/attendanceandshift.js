'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendanceAndShift extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendanceAndShift.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      AttendanceAndShift.belongsTo(models.Attendance, { foreignKey: 'attendanceUuid' });
      AttendanceAndShift.belongsTo(models.Shift, { foreignKey: 'shiftUuid' });
    }
  }
  AttendanceAndShift.init({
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
    modelName: 'AttendanceAndShift',
  });
  return AttendanceAndShift;
};