'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class UserToken extends Model {
    static associate(models) {
      UserToken.belongsTo(models.User, { foreignKey: 'userUuid', as: 'user' });
    }
  }

  UserToken.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    userUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "userUuid is required" },
        notEmpty: { msg: "userUuid cannot be empty" }
      }
    },
    refresh_token: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: "refresh_token is required" },
        notEmpty: { msg: "refresh_token cannot be empty" }
      }
    }
  }, {
    sequelize,
    modelName: 'UserToken',
  });

  return UserToken;
};
