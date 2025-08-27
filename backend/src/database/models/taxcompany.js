'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class TaxCompany extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      TaxCompany.belongsTo(models.Employee, {
        foreignKey: 'deductorUuid',
      });
    }
  }
  TaxCompany.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    rocNumber: DataTypes.STRING,
    incorporationDate: DataTypes.DATE,
    tapAccountNo: DataTypes.STRING,
    scpAccountNo: DataTypes.STRING,
    taxPaymentFrequency: DataTypes.STRING,
    deductorName: DataTypes.STRING,
    deductorIdNumber: DataTypes.STRING,
    deductorDesignation: DataTypes.STRING,
    isEmployee: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    deductorType: {
      type:DataTypes.STRING
    },
    deductorUuid: {
      type: DataTypes.UUID,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'TaxCompany',
  });
  return TaxCompany;
};