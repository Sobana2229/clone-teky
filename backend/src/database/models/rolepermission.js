'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class RolePermission extends Model {
    static associate(models) {
      RolePermission.belongsTo(models.Role, {
        foreignKey: "roleUuid",
        as: "role"
      })
      RolePermission.belongsTo(models.Permission, {
        foreignKey: "permissionUuid",
        as: "permission"
      })
    }
  }
  RolePermission.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    roleUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your role"
        },
        notEmpty: {
          msg: "Please enter your role"
        }
      },
      references: {
        model: 'Role',
        key: 'uuid'
      }
    },
    permissionUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your permission"
        },
        notEmpty: {
          msg: "Please enter your permission"
        }
      },
      references: {
        model: 'Permission',
        key: 'uuid'
      }
    }
  }, {
    sequelize,
    modelName: 'RolePermission',
  });
  return RolePermission;
};