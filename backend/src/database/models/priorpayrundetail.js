'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class PriorPayrunDetail extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      PriorPayrunDetail.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      PriorPayrunDetail.belongsTo(models.SalaryComponentEarning, { foreignKey: 'salaryComponentEarningUuid' });
      PriorPayrunDetail.belongsTo(models.SalaryComponentReimbursement, { foreignKey: 'salaryComponentReimbursementUuid' });
      PriorPayrunDetail.belongsTo(models.SalaryComponentDefault, { foreignKey: 'salaryComponentDefaultUuid' });
    }
  }
  PriorPayrunDetail.init({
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
    salaryComponentEarningUuid: DataTypes.UUID,
    salaryComponentReimbursementUuid: DataTypes.UUID,
    salaryComponentDefaultUuid: DataTypes.UUID,
    period: DataTypes.STRING,
    name: DataTypes.STRING,
    value: DataTypes.STRING,
    savePrefs: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'PriorPayrunDetail',
  });
  return PriorPayrunDetail;
};