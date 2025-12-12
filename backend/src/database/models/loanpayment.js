'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LoanPayment extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LoanPayment.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      LoanPayment.belongsTo(models.Loan, { foreignKey: 'loanUuid'});
      LoanPayment.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
      LoanPayment.belongsTo(models.Payrun, { foreignKey: 'payrunUuid' });
    }
  }
  LoanPayment.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
    },
    organizationUuid: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    loanUuid: {
      type: DataTypes.UUID,
    },
    employeeUuid: {
      type: DataTypes.UUID,
    },
    payrunUuid: {
      type: DataTypes.UUID,
    },
    payDate: DataTypes.STRING,
    instalment: DataTypes.INTEGER,
    amount: DataTypes.DECIMAL,
    isReverted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    revertedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    revertedBy: {
      type: DataTypes.UUID,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'LoanPayment',
  });
  return LoanPayment;
};