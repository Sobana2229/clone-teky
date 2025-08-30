'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendanceEmployee extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendanceEmployee.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      AttendanceEmployee.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
    }
  }
  AttendanceEmployee.init({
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
    checkIn: DataTypes.DATE,
    checkOut: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'AttendanceEmployee',
  });
  return AttendanceEmployee;
};