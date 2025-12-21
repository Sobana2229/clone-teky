'use strict';
const {
  Model
} = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ReimbursementEmployeePortal extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      ReimbursementEmployeePortal.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      ReimbursementEmployeePortal.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
      ReimbursementEmployeePortal.hasMany(models.ReimbursementEmployeePortalBill, { foreignKey: 'reimbursementEmployeePortalUuid' , as: 'bills' });
    }
  }
  ReimbursementEmployeePortal.init({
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
    },
    claimDate: DataTypes.DATE,
    claimNumber: DataTypes.STRING,
    status: {
      type: DataTypes.ENUM('approve', 'submitted', 'reject', 'draft', 'recalled', 'cancelled'),
      defaultValue: 'submitted'
    },
    totalAmount: DataTypes.DECIMAL,
    approvedAmount: DataTypes.DECIMAL
  }, {
    sequelize,
    modelName: 'ReimbursementEmployeePortal',
  });
  return ReimbursementEmployeePortal;
};
