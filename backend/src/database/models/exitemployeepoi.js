'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ExitEmployeePoi extends Model {
    static associate(models) {
      ExitEmployeePoi.belongsTo(models.Organizations, {
        foreignKey: 'organizationUuid',
        as: 'Organization'
      });
      
      ExitEmployeePoi.belongsTo(models.Employee, {
        foreignKey: 'employeeUuid',
        as: 'Employee'
      });
      
      ExitEmployeePoi.belongsTo(models.EmployeeExitPayrun, {
        foreignKey: 'employeeExitPayrunUuid',
        as: 'EmployeeExitPayrun'
      });

      ExitEmployeePoi.hasMany(models.ExitEmployeePoiDeduction, {
        foreignKey: 'exitEmployeePoiUuid',
        as: 'Deductions'
      });
    }
  }
  ExitEmployeePoi.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    organizationUuid: DataTypes.UUID,
    employeeExitPayrunUuid: DataTypes.UUID,
    employeeUuid: DataTypes.UUID,
    bonus: DataTypes.DECIMAL,
    commission: DataTypes.DECIMAL,
    augustBasic: DataTypes.DECIMAL,
    houseRACorrection: DataTypes.DECIMAL,
    transportCarAllowance: DataTypes.DECIMAL,
    lunchAllowance: DataTypes.DECIMAL,
    leaveEncashment: DataTypes.DECIMAL,
    gratuity: DataTypes.DECIMAL,
    noticePayHold: DataTypes.BOOLEAN,
    noticePayType: {
      type: DataTypes.ENUM('payable', 'receivable')
    },
    status: {
      type: DataTypes.ENUM('draft', 'paymentDue', 'paid', 'reject')
    },
    payableAmount: DataTypes.DECIMAL,
    receivableAmount: DataTypes.DECIMAL,
    finalSettlementNotes: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'ExitEmployeePoi',
    tableName: 'ExitEmployeePoi'
  });
  return ExitEmployeePoi;
};