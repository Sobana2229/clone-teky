'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Permission extends Model {
    static associate(models) {
      Permission.belongsToMany(models.Role, {
        through: models.RolePermission,
        foreignKey: "permissionUuid",
        otherKey: "roleUuid",
        as: "roles"
      })
      Permission.belongsTo(models.CategoryPermission, {
        foreignKey: "categoryUuid",
        as: "category"
      })
    }
  }
  Permission.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your permission name"
        },
        notEmpty: {
          msg: "Please enter your permission name"
        }
      }
    },
    path: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your path name"
        },
        notEmpty: {
          msg: "Please enter your path name"
        }
      }
    },
    categoryUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your category"
        },
        notEmpty: {
          msg: "Please enter your category"
        }
      },
      references: {
        model: 'Category',
        key: 'uuid'
      }
    }
  }, {
    sequelize,
    modelName: 'Permission',
  });
  return Permission;
};