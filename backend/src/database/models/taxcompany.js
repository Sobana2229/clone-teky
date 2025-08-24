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
      // define association here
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
    deductorFatherName: DataTypes.STRING,
    deductorDesignation: DataTypes.STRING,
    isEmployee: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    deductorType: {
      type: DataTypes.ENUM('Red IC', 'Green IC', 'Purple IC', 'Yellow IC'),
      defaultValue: "Green IC"
    }
  }, {
    sequelize,
    modelName: 'TaxCompany',
  });
  return TaxCompany;
};