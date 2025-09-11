'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class PayrunRecordPayment extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      PayrunRecordPayment.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      PayrunRecordPayment.belongsTo(models.Payrun, { foreignKey: 'payrunUuid' });
    }
  }
  PayrunRecordPayment.init({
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
    payrunUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "payrunUuid is required" },
        isUUID: 4
      }
    },
    paymentDate: DataTypes.DATE,
    paidThroughAccount: DataTypes.STRING,
    sendPayslipNotification: DataTypes.BOOLEAN,
    countEmployees: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'PayrunRecordPayment',
  });
  return PayrunRecordPayment;
};