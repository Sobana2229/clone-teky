'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ReimbursementEmployeePortalBill extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      ReimbursementEmployeePortalBill.belongsTo(models.SalaryDetailComponent, { foreignKey: 'salaryDetailComponentUuid' });
      ReimbursementEmployeePortalBill.belongsTo(models.ReimbursementEmployeePortal, { foreignKey: 'reimbursementEmployeePortalUuid' });
    }
  }
  ReimbursementEmployeePortalBill.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    salaryDetailComponentUuid: {
      type: DataTypes.UUID,
    },
    reimbursementEmployeePortalUuid: {
      type: DataTypes.UUID,
    },
    billDate: DataTypes.DATE,
    billNo: DataTypes.STRING,
    billAmount: DataTypes.DECIMAL,
    remarks: DataTypes.TEXT,
  }, {
    sequelize,
    modelName: 'ReimbursementEmployeePortalBill',
  });
  return ReimbursementEmployeePortalBill;
};