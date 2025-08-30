'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ShiftEmployee extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      ShiftEmployee.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      ShiftEmployee.belongsTo(models.Shift, { foreignKey: 'shiftUuid' });
      ShiftEmployee.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
    }
  }
  ShiftEmployee.init({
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
    shiftUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "shiftUuid is required" },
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
    fromDate: DataTypes.DATE,
    toDate: DataTypes.DATE,
    reason: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'ShiftEmployee',
  });
  return ShiftEmployee;
};