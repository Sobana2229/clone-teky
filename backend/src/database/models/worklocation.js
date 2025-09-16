'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class WorkLocation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      WorkLocation.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      WorkLocation.belongsTo(models.State, { foreignKey: 'stateId' });
      WorkLocation.belongsTo(models.City, { foreignKey: 'cityId' });
    }
  }
  WorkLocation.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    workLocationName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: "Organization company name is required" },
        notEmpty: { msg: "Organization company name cannot be empty" }
      }
    },
    addressLine1: DataTypes.STRING,
    addressLine2: DataTypes.STRING,
    organizationUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "organizationUuid is required" },
        isUUID: 4
      }
    },
    stateId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: "State is required" }
      }
    },
    cityId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: "City is required" }
      }
    },
    postalCode: DataTypes.STRING,
    isAddressFilled: DataTypes.BOOLEAN,
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
    },
    addressDetail: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'WorkLocation',
  });
  return WorkLocation;
};