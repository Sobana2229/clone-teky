'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendancePolicy extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendancePolicy.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
    }
  }
  AttendancePolicy.init({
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
    workingHoursCalculation: DataTypes.STRING,
    expectedHoursMode: DataTypes.STRING,
    hoursSettingMode: DataTypes.STRING,
    fullDayHours: DataTypes.TIME,
    halfDayHours: DataTypes.TIME,
    expectedHoursPerDay: DataTypes.TIME,
    allowOvertimeAndDeviation: DataTypes.BOOLEAN,
    imposeMaximumHoursPerDay: DataTypes.BOOLEAN,
    maxFullDayHours: DataTypes.TIME,
    maxHalfDayHours: DataTypes.TIME
  }, {
    sequelize,
    modelName: 'AttendancePolicy',
  });
  return AttendancePolicy;
};