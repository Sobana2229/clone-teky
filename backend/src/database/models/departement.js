'use strict';
const {
  Model,
  ValidationError
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Departement extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Departement.belongsTo(models.Organizations, { foreignKey: 'organizationUuid' });
      Departement.hasOne(models.AttendanceAndDepartment, { foreignKey: 'departmentUuid' });
      Departement.hasOne(models.EligibilityCriteriaShift, { foreignKey: 'departmentUuid' });
    }
  }
  Departement.init({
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
    },
    organizationUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "organizationUuid is required" },
        isUUID: 4
      }
    },
    departmentCode: {
      type: DataTypes.STRING,
    },
    description: {
      type: DataTypes.STRING,
    },
  }, {
    sequelize,
    modelName: 'Departement',
  });

  Departement.addHook('beforeCreate', async (departement) => { 
    const exists = await Departement.findOne({ 
      where: { 
        organizationUuid: departement.organizationUuid, 
        name: departement.name 
      } 
    }); 
 
    if (exists) { 
      throw new ValidationError(`Departement name '${departement.name}' already exists in this organization`, [
        {
          message: `Departement name '${departement.name}' already exists in this organization`,
          type: 'unique violation',
          path: 'name',
          value: departement.name
        }
      ]); 
    } 
  });

  return Departement;
};