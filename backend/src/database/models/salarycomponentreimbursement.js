'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class SalaryComponentReimbursement extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      SalaryComponentReimbursement.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      SalaryComponentReimbursement.belongsTo(models.ReimbursementType, { foreignKey: 'reimbursementTypeUuid' });
    }
  }
  SalaryComponentReimbursement.init({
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
    reimbursementTypeUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "reimbursementTypeUuid is required" },
        isUUID: 4
      }
    },
    nameInPayslip: DataTypes.STRING,
    includeFlexibleBenefit: DataTypes.BOOLEAN,
    restrictFBPOverride: DataTypes.BOOLEAN,
    isCarryForward: DataTypes.BOOLEAN,
    amount: DataTypes.DECIMAL,
    markAsActive: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'SalaryComponentReimbursement',
  });
  return SalaryComponentReimbursement;
};