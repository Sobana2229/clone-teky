'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Organizations extends Model {
    static associate(models) {
      Organizations.belongsTo(models.Country, { foreignKey: 'countryId' });
      Organizations.belongsTo(models.Industry, { foreignKey: 'industryUuid' });
      Organizations.belongsTo(models.State, { foreignKey: 'stateId' });
      Organizations.belongsTo(models.City, { foreignKey: 'cityId' });
      Organizations.belongsTo(models.BankName, { foreignKey: 'bankNameUuid' });
      Organizations.belongsTo(models.NatureOfBusiness, { foreignKey: 'natureOfBusinessesUuid' });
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
        notNull: { msg: "Organization company name is required" },
        notEmpty: { msg: "Organization company name cannot be empty" }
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
    },
    postalCode: DataTypes.STRING,
    isFinancial: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },
    bankNameUuid: {
      type: DataTypes.UUID,
    },
    natureOfBusinessesUuid: {
      type: DataTypes.UUID,
    },
    bankAccountName: DataTypes.STRING,
    bankAccountNumber: DataTypes.STRING,
    website: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'Organizations',
  });

  return Organizations;
};
