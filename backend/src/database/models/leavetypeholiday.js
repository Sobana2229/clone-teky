'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LeaveTypeHoliday extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LeaveTypeHoliday.belongsTo(models.Organizations, { 
        foreignKey: 'organizationUuid', 
        as: 'organizationDetail' 
      });
      
      LeaveTypeHoliday.hasMany(models.LeaveTypeHolidayApplicableFor, { 
        foreignKey: 'leaveTypeHolidayUuid',
        as: 'applicableFor'
      });
    }
  }
  LeaveTypeHoliday.init({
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
    name: {
      type: DataTypes.STRING,
    },
    startDate: {
      type: DataTypes.DATE,
    },
    endDate: {
      type: DataTypes.DATE,
    },
    classification: {
      type: DataTypes.STRING,
    },
    description: {
      type: DataTypes.STRING,
    },
    reminderDays: {
      type: DataTypes.INTEGER,
    },
    notifyEmployees: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    reprocessLeaveApplications: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'LeaveTypeHoliday',
  });
  return LeaveTypeHoliday;
};