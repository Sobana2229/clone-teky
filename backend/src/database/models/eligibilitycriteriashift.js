'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EligibilityCriteriaShift extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      EligibilityCriteriaShift.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      EligibilityCriteriaShift.belongsTo(models.Shift, { foreignKey: 'shiftUuid' });
      EligibilityCriteriaShift.belongsTo(models.City, {
        foreignKey: 'cityId'
      });
      EligibilityCriteriaShift.belongsTo(models.Departement, { foreignKey: 'departmentUuid' });
    }
  }
  EligibilityCriteriaShift.init({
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
    cityId: {
      type: DataTypes.INTEGER,
    },
    departmentUuid: {
      type: DataTypes.UUID,
    },
    field: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'EligibilityCriteriaShift',
  });
  return EligibilityCriteriaShift;
};