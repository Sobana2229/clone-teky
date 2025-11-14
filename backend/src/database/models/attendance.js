'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Attendance extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Attendance.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      Attendance.hasMany(models.AttendanceAndDepartment, { foreignKey: 'attendanceUuid' });
      Attendance.hasMany(models.AttendanceAndEmploymentType, { foreignKey: 'attendanceUuid' });
      Attendance.hasMany(models.AttendanceAndUser, { foreignKey: 'attendanceUuid' });
      Attendance.hasMany(models.AttendanceAndShift, { foreignKey: 'attendanceUuid' });
      Attendance.hasMany(models.AttendanceGracePeriodRule, { 
        foreignKey: 'attendanceUuid',
      });
      Attendance.hasOne(models.EffectiveDayAttendancePlan, {
        foreignKey: 'attendanceUuid',
        as: 'attendancePlan'
      });
    }
  }
  Attendance.init({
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
    settingsName: DataTypes.STRING,
    applicableTo: DataTypes.STRING,
    workingHoursCalculation: DataTypes.STRING,
    expectedHoursMode: DataTypes.STRING,
    hoursSettingMode: DataTypes.STRING,
    fullDayHours: DataTypes.TIME,
    halfDayHours: DataTypes.TIME,
    expectedHoursPerDay: DataTypes.TIME,
    allowOvertimeAndDeviation: DataTypes.BOOLEAN,
    imposeMaximumHoursPerDay: DataTypes.BOOLEAN,
    maxHoursPerDay: DataTypes.TIME,
    roundOff: DataTypes.BOOLEAN,
    roundOffFirstCheckIn: DataTypes.INTEGER,
    roundOffLastCheckOut: DataTypes.INTEGER,
    roundOffWorkedHours: DataTypes.INTEGER,
    gracePeriodPolicy: DataTypes.BOOLEAN,
    regularizationPolicy: DataTypes.STRING,
    regularizationDaysLimit: DataTypes.DECIMAL,
    restrictRegularizationDays: DataTypes.BOOLEAN,
    maxRegularizationDaysPerMonth: DataTypes.DECIMAL,
  }, {
    sequelize,
    modelName: 'Attendance',
  });
  return Attendance;
};