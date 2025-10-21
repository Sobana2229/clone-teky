'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Payrun extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Payrun.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      Payrun.hasMany(models.PayrunEmployeeSummary, { foreignKey: 'payrunUuid' });
      Payrun.hasOne(models.PayrunRecordPayment, { foreignKey: 'payrunUuid' });
    }
  }
  Payrun.init({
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
    status: {
      type: DataTypes.ENUM('draft', 'paymentDue', 'paid'),
      defaultValue: 'draft',
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your type"
        },
        notEmpty: {
          msg: "Please enter your type"
        },
        isIn: {
          args: [['draft', 'paymentDue', 'paid', 'reject']],
          msg: "Status field only accepts 'draft', 'paymentDue' or 'paid'"
        }
      }
    },
    type: DataTypes.STRING,
    paymentDate: DataTypes.DATE,
    detail: DataTypes.STRING,
    numberEmployees: DataTypes.INTEGER,
    taxes: DataTypes.DECIMAL,
    benefit: DataTypes.DECIMAL,
    deduction: DataTypes.DECIMAL,
    payrollCost: DataTypes.DECIMAL,
    totalNetPay: DataTypes.DECIMAL,
    postJournalEntries: DataTypes.BOOLEAN,
    reason: DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'Payrun',
  });
  return Payrun;
};