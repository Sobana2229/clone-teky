'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class CoreHoursSlotShift extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      CoreHoursSlotShift.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      CoreHoursSlotShift.belongsTo(models.Shift, { foreignKey: 'shiftUuid' });
    }
  }
  CoreHoursSlotShift.init({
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
    from: DataTypes.TIME,
    to: DataTypes.TIME,
  }, {
    sequelize,
    modelName: 'CoreHoursSlotShift',
  });
  return CoreHoursSlotShift;
};