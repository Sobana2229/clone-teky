'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class UserOrganizations extends Model {
    static associate(models) {
      UserOrganizations.belongsTo(models.Organizations, { foreignKey: 'organizationUuid' });
      UserOrganizations.belongsTo(models.Users, { foreignKey: 'userUuid' });
      UserOrganizations.belongsTo(models.Roles, { foreignKey: 'roleUuid' });
    }
  }

  UserOrganizations.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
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