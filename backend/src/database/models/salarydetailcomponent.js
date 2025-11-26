'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class SalaryDetailComponent extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      SalaryDetailComponent.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      SalaryDetailComponent.belongsTo(models.SalaryDetail, { foreignKey: 'salaryDetailUuid', });
      SalaryDetailComponent.belongsTo(models.SalaryComponentEarning, { foreignKey: 'salaryComponentEarningUuid', });
      SalaryDetailComponent.belongsTo(models.SalaryComponentReimbursement, { foreignKey: 'salaryComponentReimbursementUuid' });
      SalaryDetailComponent.belongsTo(models.SalaryDetailRevise, { foreignKey: 'salaryDetailReviseUuid', });
      SalaryDetailComponent.belongsTo(models.Payrun, { foreignKey: 'usedInPayrunUuid', as: 'usedInPayrun' });
    }
  }
  SalaryDetailComponent.init({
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
    salaryDetailUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "salaryDetailUuid is required" },
        isUUID: 4
      }
    },
    salaryDetailReviseUuid: {
      type: DataTypes.UUID,
    },
    salaryComponentEarningUuid: {
      type: DataTypes.UUID,
      // allowNull: false,
      // validate: {
      //   notNull: { msg: "salaryComponentEarningUuid is required" },
      //   isUUID: 4
      // }
    },
    salaryComponentReimbursementUuid: {
      type: DataTypes.UUID,
      // allowNull: false,
      // validate: {
      //   notNull: { msg: "salaryComponentReimbursementUuid is required" },
      //   isUUID: 4
      // }
    },
    amount: DataTypes.DECIMAL,
    type: DataTypes.STRING,
    payoutDate: {
      type: DataTypes.DATE,
    },
    isChecked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    usedInPayrunUuid: {
      type: DataTypes.UUID,
      allowNull: true,
      // Reference to Payrun that used this one-time earning
      // If set, means this one-time earning has been used in a paid payrun
    }
  }, {
    sequelize,
    modelName: 'SalaryDetailComponent',
  });
  return SalaryDetailComponent;
};