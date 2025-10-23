'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class SetupPreference extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      SetupPreference.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      SetupPreference.belongsTo(models.PaySchedule, { foreignKey: 'payscheduleUuid' });
    }
  }
  SetupPreference.init({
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
    payscheduleUuid: DataTypes.UUID,
    attendanceCycle: DataTypes.STRING,
    reportGenerationDay: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'SetupPreference',
  });
  return SetupPreference;
};