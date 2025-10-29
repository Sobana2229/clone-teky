'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AdditionalUserInvitation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      AdditionalUserInvitation.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      AdditionalUserInvitation.belongsTo(models.AdditionalUser, { foreignKey: 'additionalUserUuid' });
      
    }
  }
  AdditionalUserInvitation.init({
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
    additionalUserUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "additionalUserUuid is required" },
        isUUID: 4
      }
    },
  }, {
    sequelize,
    modelName: 'AdditionalUserInvitation',
  });
  return AdditionalUserInvitation;
};