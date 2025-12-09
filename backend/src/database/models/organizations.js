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
      Organizations.belongsTo(models.Designation, { foreignKey: 'designationUuid' });
      Organizations.belongsTo(models.WorkLocation, { foreignKey: 'workLocationUuid' });
    }

    static generateOrganizationId() {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = '';
      for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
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
    workLocationUuid: {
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
    companyEmail: DataTypes.STRING,
    companyPhone: DataTypes.STRING,
    phoneCode: DataTypes.STRING,
    flagIso: DataTypes.STRING,
    dateFormat: DataTypes.STRING,
    workLocationName: DataTypes.STRING,
    addressDetail: DataTypes.STRING,
    branchName: DataTypes.STRING,
    accountType: DataTypes.STRING,
    currency: DataTypes.STRING,
    phoneCodeContactPerson: DataTypes.STRING,
    phoneContactPerson: DataTypes.STRING,
    workEmailContactPerson: DataTypes.STRING,
    firstName: DataTypes.STRING,
    lastName: DataTypes.STRING,
    designationUuid: {
      type: DataTypes.UUID,
    },
    organizationId: {
      type: DataTypes.STRING,
      defaultValue() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
      }
    },
  }, {
    sequelize,
    modelName: 'Organizations',
  });

  return Organizations;
};
