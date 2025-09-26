'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class City extends Model {
    static associate(models) {
      City.belongsTo(models.State, { foreignKey: 'state_id' });
      City.hasMany(models.Organizations, { foreignKey: 'cityId' });
      City.hasOne(models.EligibilityCriteriaShift, { foreignKey: 'cityId' });
    }
  }
  City.init({
    name: DataTypes.STRING,
    state_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'City',
  });
  return City;
};