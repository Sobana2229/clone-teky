'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class PayRunRestriction extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      PayRunRestriction.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      PayRunRestriction.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
      PayRunRestriction.belongsTo(models.Payrun, { foreignKey: 'payrunUuid' });
    }
  }
  PayRunRestriction.init({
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
    },
    employeeUuid: {
      type: DataTypes.UUID,
    },
    reason: {
      type: DataTypes.STRING,
    },
    status: {
      type: DataTypes.ENUM('skipped', 'salary hold'),
    },
  }, {
    sequelize,
    modelName: 'PayRunRestriction',
  });
  return PayRunRestriction;
};