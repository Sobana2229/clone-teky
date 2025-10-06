'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class CriteriaBasedEmployees extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      CriteriaBasedEmployees.belongsTo(models.LeaveTypes, {
        foreignKey: 'leaveTypeUuid',
        as: 'leaveType'
      });

      CriteriaBasedEmployees.belongsTo(models.Organizations, {
        foreignKey: 'organizationUuid', 
        as: 'organizationDetail' 
      });

      CriteriaBasedEmployees.belongsTo(models.City, {
        foreignKey: 'cityId',
      });

      CriteriaBasedEmployees.belongsTo(models.Departement, {
        foreignKey: 'departmentUuid',
      });

      CriteriaBasedEmployees.belongsTo(models.Designation, {
        foreignKey: 'designationUuid',
      });

      CriteriaBasedEmployees.belongsTo(models.Shift, {
        foreignKey: 'shiftUuid',
      });
    }
  }
  CriteriaBasedEmployees.init({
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
    leaveTypeUuid: {
      type: DataTypes.UUID,
    },
    field: {
      type: DataTypes.STRING,
    },
    cityId: {
      type: DataTypes.INTEGER,
    },
    departmentUuid: {
      type: DataTypes.UUID,
    },
    shiftUuid: {
      type: DataTypes.UUID,
    },
    designationUuid: {
      type: DataTypes.UUID,
    },
    genderValue: {
      type: DataTypes.STRING,
    }
  }, {
    sequelize,
    modelName: 'CriteriaBasedEmployees',
  });
  return CriteriaBasedEmployees;
};