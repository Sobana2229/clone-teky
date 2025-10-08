'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LeaveEmployee extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LeaveEmployee.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      LeaveEmployee.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
      LeaveEmployee.belongsTo(models.LeaveTypes, { foreignKey: 'leaveUuid' });
    }
  }
  LeaveEmployee.init({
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
    leaveUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "leaveUuid is required" },
        isUUID: 4
      }
    },
    status: {
      type: DataTypes.ENUM('draft', 'pending', 'approved', 'rejected', 'canceled'),
    },
    dayCount: DataTypes.INTEGER,
    dateFrom: DataTypes.DATE,
    dateTo: DataTypes.DATE,
    reason: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'LeaveEmployee',
  });
  return LeaveEmployee;
};