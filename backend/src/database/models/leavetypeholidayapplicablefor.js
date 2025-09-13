'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LeaveTypeHolidayApplicableFor extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LeaveTypeHolidayApplicableFor.belongsTo(models.Organizations, { 
        foreignKey: 'organizationUuid', 
        as: 'organizationDetail' 
      });
      
      LeaveTypeHolidayApplicableFor.belongsTo(models.LeaveTypeHoliday, { 
        foreignKey: 'leaveTypeHolidayUuid',
        as: 'leaveTypeHoliday'
      });

      LeaveTypeHolidayApplicableFor.belongsTo(models.City, {
        foreignKey: 'cityId',
        as: 'city'
      });
      
      LeaveTypeHolidayApplicableFor.belongsTo(models.Shift, {
        foreignKey: 'shiftUuid',
        as: 'shift'
      });
    }
  }
  LeaveTypeHolidayApplicableFor.init({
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
    leaveTypeHolidayUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "leaveTypeHolidayUuid is required" },
        isUUID: 4
      }
    },
    field: {
      type: DataTypes.STRING,
    },
    cityId: {
      type: DataTypes.INTEGER,
    },
    shiftUuid: {
      type: DataTypes.UUID,
    }
  }, {
    sequelize,
    modelName: 'LeaveTypeHolidayApplicableFor',
  });
  return LeaveTypeHolidayApplicableFor;
};