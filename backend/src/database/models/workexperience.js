'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class WorkExperience extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      WorkExperience.belongsTo(models.Organizations, { foreignKey: 'organizationUuid' });
      WorkExperience.belongsTo(models.EmployeePersonalDetail, { foreignKey: 'employeePersonalDetailUuid' });
    }
  }
  WorkExperience.init({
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
    companyName: DataTypes.STRING,
    jobTitle: DataTypes.STRING,
    fromDate: DataTypes.DATE,
    toDate: DataTypes.DATE,
    jobDescription: DataTypes.STRING,
    isRelevant: DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'WorkExperience',
  });
  return WorkExperience;
};