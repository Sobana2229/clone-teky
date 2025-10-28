'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Role extends Model {
    static associate(models) {
      Role.hasMany(models.User, {
        foreignKey: "roleUuid",
        as: "users"
      })
      Role.belongsToMany(models.Permission, {
        through: models.RolePermission,
        foreignKey: "roleUuid",
        otherKey: "permissionUuid",
        as: "permissions"
      })
      Role.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
    }
  }
  Role.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: {
        msg: "Role name already exists"
      },
      validate: {
        notNull: {
          msg: "Please enter your role name"
        },
        notEmpty: {
          msg: "Please enter your role name"
        }
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your status"
        },
        notEmpty: {
          msg: "Please enter your status"
        },
        isIn: {
          args: [["active", "inactive"]],
          msg: "Status field only accepts 'active' or 'inactive"
        }
      }
    },
    description: DataTypes.STRING,
    organizationUuid: {
      type: DataTypes.UUID,
    },
  }, {
    sequelize,
    modelName: 'Role',
  });
  return Role;
};