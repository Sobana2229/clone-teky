'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class TaxIndividual extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  TaxIndividual.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    ieNumber: DataTypes.STRING,
    registerDate: DataTypes.DATE,
    tapAccountNo: DataTypes.STRING,
    scpAccountNo: DataTypes.STRING,
    taxPaymentFrequency: DataTypes.STRING,
    individualEmployerName: DataTypes.STRING,
    rocNumber: DataTypes.STRING,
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
    modelName: 'TaxIndividual',
  });
  return TaxIndividual;
};