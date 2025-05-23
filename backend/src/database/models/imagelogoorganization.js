'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ImageLogoOrganization extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  ImageLogoOrganization.init({
    filename: DataTypes.STRING,
    mimetype: DataTypes.STRING,
    buffer: DataTypes.BLOB
  }, {
    sequelize,
    modelName: 'ImageLogoOrganization',
  });
  return ImageLogoOrganization;
};