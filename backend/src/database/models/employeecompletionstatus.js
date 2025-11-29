'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class EmployeeCompletionStatus extends Model {
    static associate(models) {
      EmployeeCompletionStatus.belongsTo(models.Employee, {
        foreignKey: 'employeeUuid',
        as: 'Employee'
      });
    }
  }
  
  EmployeeCompletionStatus.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    employeeUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: 'Employees',
        key: 'uuid'
      }
    },
    basicDetailsCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    salaryDetailCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    personalDetailCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    bankDetailCompleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    sequelize,
    modelName: 'EmployeeCompletionStatus',
    tableName: 'EmployeeCompletionStatuses',
    timestamps: true
  });
  
  return EmployeeCompletionStatus;
};

