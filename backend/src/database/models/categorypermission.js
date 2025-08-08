'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class CategoryPermission extends Model {
    static associate(models) {
      CategoryPermission.hasMany(models.Permission, {
        foreignKey: "categoryUuid",
        as: "permissions"
      })
    }
  }
  CategoryPermission.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: {
        msg: "Category Permission name already exists"
      },
      validate: {
        notNull: {
          msg: "Please enter your category name"
        },
        notEmpty: {
          msg: "Please enter your category name"
        }
      }
    }
  }, {
    sequelize,
    modelName: 'CategoryPermission',
  });
  return CategoryPermission;
};