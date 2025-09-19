'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ExitEmployeePoiDeduction extends Model {
    static associate(models) {
      ExitEmployeePoiDeduction.belongsTo(models.Organizations, {
        foreignKey: 'organizationUuid',
        as: 'Organization'
      });
      
      ExitEmployeePoiDeduction.belongsTo(models.ExitEmployeePoi, {
        foreignKey: 'exitEmployeePoiUuid',
        as: 'ExitEmployeePoi'
      });
    }
  }
  ExitEmployeePoiDeduction.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    organizationUuid: DataTypes.UUID,
    exitEmployeePoiUuid: DataTypes.UUID,
    name: DataTypes.STRING,
    amount: DataTypes.DECIMAL
  }, {
    sequelize,
    modelName: 'ExitEmployeePoiDeduction',
    tableName: 'ExitEmployeePoiDeductions'
  });
  return ExitEmployeePoiDeduction;
};