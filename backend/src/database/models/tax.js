'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Tax extends Model {
    static associate(models) {
      Tax.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });

      Tax.belongsTo(models.TaxCompany, {
        foreignKey: 'taxCompaniesUuid',
      });

      Tax.belongsTo(models.TaxIndividual, {
        foreignKey: 'taxIndividualUuid',
      });
    }
  }

  Tax.init(
    {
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
      taxCompaniesUuid: {
        type: DataTypes.UUID,
      },
      taxIndividualUuid: {
        type: DataTypes.UUID,
      },
    },
    {
      sequelize,
      modelName: 'Tax',
      tableName: 'Taxes',
    }
  );

  return Tax;
};
