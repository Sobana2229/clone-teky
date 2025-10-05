'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EmployeeRegilastionDetail extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      EmployeeRegilastionDetail.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      EmployeeRegilastionDetail.belongsTo(models.EmployeeRegilastion, { foreignKey: 'employeeRegilastionUuid' });
    }
  }
  EmployeeRegilastionDetail.init({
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
    employeeRegilastionUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "employeeRegilastionUuid is required" },
        isUUID: 4
      }
    },
    actualCheckIn: DataTypes.TIME,
    actualCheckOut: DataTypes.TIME,
    date: DataTypes.DATE,
    loggedCheckIn: DataTypes.TIME,
    loggedCheckOut: DataTypes.TIME,
  }, {
    sequelize,
    modelName: 'EmployeeRegilastionDetail',
  });
  return EmployeeRegilastionDetail;
};