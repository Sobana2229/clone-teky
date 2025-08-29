'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AttendanceAndEmploymentType extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AttendanceAndEmploymentType.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      AttendanceAndEmploymentType.belongsTo(models.Attendance, { foreignKey: 'attendanceUuid' });
      AttendanceAndEmploymentType.belongsTo(models.EmploymentType, { foreignKey: 'employmentTypeUuid' });
    }
  }
  AttendanceAndEmploymentType.init({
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
    employmentTypeUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "employmentTypeUuid is required" },
        isUUID: 4
      }
    },
  }, {
    sequelize,
    modelName: 'AttendanceAndEmploymentType',
  });
  return AttendanceAndEmploymentType;
};