'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class UserOrganizations extends Model {
    static associate(models) {
      UserOrganizations.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      UserOrganizations.belongsTo(models.User, { foreignKey: 'userUuid' });
      UserOrganizations.belongsTo(models.Role, { foreignKey: 'roleUuid' });
    }
  }

  UserOrganizations.init({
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
    userUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "userUuid is required" },
        isUUID: 4
      }
    },
    roleUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "roleUuid is required" },
        isUUID: 4
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active',
      validate: {
        isIn: {
          args: [['active', 'inactive']],
          msg: "Status must be 'active' or 'inactive'"
        }
      }
    }
  }, {
    sequelize,
    modelName: 'UserOrganizations',
    tableName: 'UserOrganizations',
  });

  return UserOrganizations;
};