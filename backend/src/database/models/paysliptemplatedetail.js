'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class PayslipTemplateDetail extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  PayslipTemplateDetail.init({
    name: DataTypes.STRING,
    show_pan: DataTypes.BOOLEAN,
    show_ytd_values: DataTypes.BOOLEAN,
    show_bank_account_number: DataTypes.BOOLEAN,
    show_work_location: DataTypes.BOOLEAN,
    show_department: DataTypes.BOOLEAN,
    show_designation: DataTypes.BOOLEAN,
    show_benefits_summary: DataTypes.BOOLEAN,
    show_organisation_address: DataTypes.BOOLEAN,
    logo_scale: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'PayslipTemplateDetail',
  });
  return PayslipTemplateDetail;
};