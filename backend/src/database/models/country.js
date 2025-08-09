'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Country extends Model {
    static associate(models) {
      Country.hasMany(models.State, { foreignKey: 'country_id' });
      Country.hasMany(models.Organizations, { foreignKey: 'countryUuid' });
    }
  }
  Country.init({
    name: DataTypes.STRING,
    iso3: DataTypes.STRING,
    phonecode: DataTypes.STRING,
    emoji: DataTypes.STRING,
    emojiU: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Country',
  });
  return Country;
};