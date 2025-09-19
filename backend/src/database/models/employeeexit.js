'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EmployeeExitPayrun extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      EmployeeExitPayrun.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      EmployeeExitPayrun.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
      EmployeeExitPayrun.hasMany(models.ExitEmployeePoi, {
        foreignKey: 'employeeExitPayrunUuid',
      });
    }
  }
  EmployeeExitPayrun.init({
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
    employeeUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "employeeUuid is required" },
        isUUID: 4
      }
    },
    lastWorkingDay: {
      type: DataTypes.DATE
    },
    reasonForExit: {
      type: DataTypes.STRING
    },
    finalPaySchedule: {
      type: DataTypes.STRING
    },
    finalSettlementDate: {
      type: DataTypes.DATE
    },
    personalEmail: {
      type: DataTypes.STRING
    },
    notes: {
      type: DataTypes.STRING
    }
  }, {
    sequelize,
    modelName: 'EmployeeExitPayrun',
  });
  return EmployeeExitPayrun;
};