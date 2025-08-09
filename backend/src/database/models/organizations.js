'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Organizations extends Model {
    static associate(models) {
      Organizations.belongsTo(models.Countries, { foreignKey: 'countryId' });
      Organizations.belongsTo(models.Industries, { foreignKey: 'industryUuid' });
      Organizations.belongsTo(models.States, { foreignKey: 'stateId' });
      Organizations.belongsTo(models.Cities, { foreignKey: 'cityId' });
    }
  }

  Organizations.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: "Organization name is required" },
        notEmpty: { msg: "Organization name cannot be empty" }
      }
    },
    countryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: "Country is required" }
      }
    },
    industryUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "Industry is required" }
      }
    },
    addressLine1: DataTypes.STRING,
    addressLine2: DataTypes.STRING,
    addressLine3: DataTypes.STRING,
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
    postalCode: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Organizations',
  });

  return Organizations;
};
