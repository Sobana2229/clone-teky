'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LoanName extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LoanName.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      LoanName.hasMany(models.Loan, { foreignKey: 'loanNameUuid'});
    }
  }
  LoanName.init({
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
    name: DataTypes.STRING,
    perquisiteRate: DataTypes.DECIMAL,
    isAdvanceSalary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    sequelize,
    modelName: 'LoanName',
  });
  return LoanName;
};