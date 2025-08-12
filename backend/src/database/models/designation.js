'use strict';
const {
  Model,
  ValidationError
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Designation extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Designation.belongsTo(models.Organizations, { foreignKey: 'organizationUuid' });
    }
  }
  Designation.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    name: DataTypes.STRING,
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
  }, {
    sequelize,
    modelName: 'Designation',
  });

  Designation.addHook('beforeCreate', async (designation) => { 
    const exists = await Designation.findOne({ 
      where: { 
        organizationUuid: designation.organizationUuid, 
        name: designation.name 
      } 
    }); 
 
    if (exists) { 
      throw new ValidationError(`Designation name '${designation.name}' already exists in this organization`, [
        {
          message: `Designation name '${designation.name}' already exists in this organization`,
          type: 'unique violation',
          path: 'name',
          value: designation.name
        }
      ]); 
    } 
  });
  return Designation;
};