'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EducationDetail extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      EducationDetail.belongsTo(models.Organizations, { foreignKey: 'organizationUuid' });
      EducationDetail.belongsTo(models.EmployeePersonalDetail, { foreignKey: 'employeePersonalDetailUuid' });
    }
  }
  EducationDetail.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    organizationUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "organizationUuid is required" },
        isUUID: 4
      }
    },
    employeePersonalDetailUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "employeePersonalDetailUuid is required" },
        isUUID: 4
      }
    },
    instituteName: DataTypes.STRING,
    degreeDiploma: DataTypes.STRING,
    specialization: DataTypes.STRING,
    dateOfCompletion: DataTypes.DATE,
    score: DataTypes.DECIMAL,
  }, {
    sequelize,
    modelName: 'EducationDetail',
  });
  return EducationDetail;
};