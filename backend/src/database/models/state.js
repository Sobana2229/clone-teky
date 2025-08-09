'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class State extends Model {
    static associate(models) {
      State.belongsTo(models.Country, { foreignKey: 'country_id' });
      State.hasMany(models.City, { foreignKey: 'state_id' });
      State.hasMany(models.Organizations, { foreignKey: 'stateUuid' });
    }
  }
  State.init({
    name: DataTypes.STRING,
    country_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'State',
  });
  return State;
};