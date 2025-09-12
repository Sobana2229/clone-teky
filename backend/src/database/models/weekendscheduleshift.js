'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class WeekendScheduleShift extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      WeekendScheduleShift.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      WeekendScheduleShift.belongsTo(models.Shift, { foreignKey: 'shiftUuid'});
    }
  }
  WeekendScheduleShift.init({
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
    shiftUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "shiftUuid is required" },
        isUUID: 4
      }
    },
    dayOfWeek: {
      type: DataTypes.ENUM(
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday'
      ),
      allowNull: false
    },
    weekNumber: {
      type: DataTypes.ENUM('All', '1st', '2nd', '3rd', '4th', '5th'),
      allowNull: false
    },
    scheduleType: {
      type: DataTypes.ENUM('Full Day', '1st Half', '2nd Half'),
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'WeekendScheduleShift',
  });
  return WeekendScheduleShift;
};