'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Shift extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Shift.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      Shift.hasMany(models.EligibilityCriteriaShift, { foreignKey: "shiftUuid" })
      Shift.hasMany(models.CoreHoursSlotShift, { foreignKey: "shiftUuid" })
      Shift.hasMany(models.WeekendScheduleShift, { foreignKey: "shiftUuid" })
      Shift.hasOne(models.AttendanceAndShift, { foreignKey: "shiftUuid" })
    }
  }
  Shift.init({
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
    shiftName: DataTypes.STRING,
    color: DataTypes.STRING,
    weekendBasedOn: DataTypes.STRING,
    fromTime: DataTypes.TIME,
    toTime: DataTypes.TIME,
    halfWorkingDay: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    sequelize,
    modelName: 'Shift',
  });
  return Shift;
};