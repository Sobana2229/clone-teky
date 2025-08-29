'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendanceAndDepartment extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendanceAndDepartment.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      AttendanceAndDepartment.belongsTo(models.Attendance, { foreignKey: 'attendanceUuid' });
      AttendanceAndDepartment.belongsTo(models.Departement, { foreignKey: 'departmentUuid' });
    }
  }
  AttendanceAndDepartment.init({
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
    attendanceUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "attendanceUuid is required" },
        isUUID: 4
      }
    },
    departmentUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "departmentUuid is required" },
        isUUID: 4
      }
    },
  }, {
    sequelize,
    modelName: 'AttendanceAndDepartment',
  });
  return AttendanceAndDepartment;
};