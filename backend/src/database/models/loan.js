'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Loan extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Loan.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      Loan.belongsTo(models.LoanName, { foreignKey: 'loanNameUuid' });
      Loan.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
      Loan.hasMany(models.LoanPayment, { foreignKey: 'loanUuid' });
    }
  }
  Loan.init({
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
    loanNameUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "loanNameUuid is required" },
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
    isSalaryAdvance: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    loanNumber: DataTypes.STRING,
    loanAmount: DataTypes.DECIMAL,
    paidOffInstalment: DataTypes.INTEGER,
    amountRepaid: DataTypes.DECIMAL,
    instalmentAmount: DataTypes.DECIMAL,
    disbursementDate: DataTypes.DATE,
    deductionStartDate: DataTypes.DATE,
    reason: DataTypes.STRING,
    exemptFromPerquisite: DataTypes.BOOLEAN,
    perquisiteRate: DataTypes.DECIMAL,
    status: {
      type: DataTypes.ENUM('open', 'closed'),
      defaultValue: 'open',
      allowNull: false
    },
  }, {
    sequelize,
    modelName: 'Loan',
  });
  return Loan;
};