'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Industry extends Model {
    static associate(models) {
      Industry.hasMany(models.Organizations, { foreignKey: 'industryUuid' });
    }
  }

  Industry.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: "Industry name is required" },
        notEmpty: { msg: "Industry name cannot be empty" }
      }
    }
  }, {
    sequelize,
    modelName: 'Industry',
    tableName: 'Industries', // Biar match sama migration
  });

  return Industry;
};
