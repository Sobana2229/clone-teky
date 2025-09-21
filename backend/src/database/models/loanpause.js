'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class LoanPause extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LoanPause.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      LoanPause.belongsTo(models.Loan, { foreignKey: 'loanUuid'});
    }
  }

  LoanPause.init(
    {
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
        allowNull: false,
      },
      pauseInstalment: {
        type: DataTypes.ENUM('immediately', 'scheduled'),
      },
      pauseDate: {
        type: DataTypes.STRING,
      },
      resumeDate: {
        type: DataTypes.STRING,
      },
      reason: {
        type: DataTypes.STRING,
      },
      status: {
        type: DataTypes.ENUM('pending', 'active', 'completed', 'cancelled'),
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      modelName: 'LoanPause',
    }
  );

  return LoanPause;
};
