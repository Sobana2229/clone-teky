'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class PaySchedule extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      PaySchedule.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      PaySchedule.hasOne(models.SetupPreference, { foreignKey: 'payscheduleUuid' });
      PaySchedule.hasMany(models.PayScheduleAndPriorPayrun, { foreignKey: 'payscheduleUuid' });
    }
  }
  PaySchedule.init({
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
    orgWorkingDays: DataTypes.INTEGER,
    payDate: DataTypes.DATE,
    payDay: DataTypes.INTEGER,
    payOn: DataTypes.STRING,
    salaryCalculation: DataTypes.STRING,
    startMonth: DataTypes.STRING,
    workDays: DataTypes.JSON,
    priorPayrunStatus: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    fiscalYear: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'PaySchedule',
  });
  return PaySchedule;
};