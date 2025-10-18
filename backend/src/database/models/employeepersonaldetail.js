'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EmployeePersonalDetail extends Model {
    static associate(models) {
      EmployeePersonalDetail.belongsTo(models.Organizations, { foreignKey: 'organizationUuid' });
      EmployeePersonalDetail.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
      EmployeePersonalDetail.hasMany(models.EducationDetail, {
        foreignKey: 'employeePersonalDetailUuid'
      });
      EmployeePersonalDetail.hasMany(models.WorkExperience, {
        foreignKey: 'employeePersonalDetailUuid'
      });
      EmployeePersonalDetail.belongsTo(models.EmploymentType, {
        foreignKey: 'employmentTypeUuid'
      });
      EmployeePersonalDetail.belongsTo(models.City, { foreignKey: 'permanentCityUuid' });
      EmployeePersonalDetail.belongsTo(models.State, { foreignKey: 'permanentStateUuid' });
      EmployeePersonalDetail.belongsTo(models.Country, { foreignKey: 'permanentCountryUuid' });
      EmployeePersonalDetail.belongsTo(models.City, { foreignKey: 'presentCityUuid' });
      EmployeePersonalDetail.belongsTo(models.State, { foreignKey: 'presentStateUuid' });
      EmployeePersonalDetail.belongsTo(models.Country, { foreignKey: 'presentCountryUuid' });
    }
  }

  EmployeePersonalDetail.init({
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
    employeeUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "employeeUuid is required" },
        isUUID: 4
      }
    },
    nickname: {
      type: DataTypes.STRING
    },
    probationEndDate: {
      type: DataTypes.DATE
    },

    // Statutory Components
    spk: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    employmentTypeUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "employmentTypeUuid is required" },
        isUUID: 4
      }
    },
    citizenshipCategory: {
      type: DataTypes.STRING,
      defaultValue: 'Local'
    },
    workPermitPassDetails: {
      type: DataTypes.STRING
    },
    employeeStatus: {
      type: DataTypes.STRING,
      defaultValue: 'Active'
    },
    dateOfExit: {
      type: DataTypes.DATE
    },
    systemRole: {
      type: DataTypes.STRING,
      defaultValue: 'Employee Self Service'
    },
    idType: {
      type: DataTypes.STRING,
      defaultValue: 'IC'
    },
    idNumber: {
      type: DataTypes.STRING
    },
    workPermitExpiry: {
      type: DataTypes.DATE
    },
    tapNo: {
      type: DataTypes.STRING
    },
    scpNo: {
      type: DataTypes.STRING
    },
    spkNo: {
      type: DataTypes.STRING
    },
    bankAccountHolder: {
      type: DataTypes.STRING
    },
    bankName: {
      type: DataTypes.STRING
    },
    bankBranch: {
      type: DataTypes.STRING
    },
    accountNumber: {
      type: DataTypes.STRING
    },

    // Personal Info
    dateOfBirth: {
      type: DataTypes.DATE
    },
    age: {
      type: DataTypes.INTEGER
    },
    maritalStatus: {
      type: DataTypes.STRING,
      defaultValue: 'Single'
    },
    residentialStatus: {
      type: DataTypes.STRING,
      defaultValue: 'Resident'
    },
    aboutMe: {
      type: DataTypes.TEXT
    },
    bloodGroup: {
      type: DataTypes.STRING
    },
    personalMobile: {
      type: DataTypes.STRING
    },
    personalEmail: {
      type: DataTypes.STRING
    },

    // Emergency Contact
    emergencyContactName: {
      type: DataTypes.STRING
    },
    emergencyContactRelationship: {
      type: DataTypes.STRING
    },
    emergencyContactMobile: {
      type: DataTypes.STRING
    },
    emergencyContactAddress: {
      type: DataTypes.STRING
    },

    // Present Address
    presentAddressLine1: {
      type: DataTypes.STRING
    },
    presentAddressLine2: {
      type: DataTypes.STRING
    },
    presentPostcode: {
      type: DataTypes.STRING
    },
    presentStateUuid: {
      type: DataTypes.INTEGER
    },
    presentCountryUuid: {
      type: DataTypes.INTEGER
    },
    presentCityUuid: {
      type: DataTypes.INTEGER
    },

    // Permanent Address
    permanentAddressLine1: {
      type: DataTypes.STRING
    },
    permanentAddressLine2: {
      type: DataTypes.STRING
    },
    permanentPostcode: {
      type: DataTypes.STRING
    },
    permanentStateUuid: {
      type: DataTypes.INTEGER
    },
    permanentCountryUuid: {
      type: DataTypes.INTEGER
    },
    permanentCityUuid: {
      type: DataTypes.INTEGER
    },

    FatherName: {
      type: DataTypes.STRING
    },
    differentlyAbledType: {
      type: DataTypes.STRING
    },
    
    // new
    dateOfExit: {
      type: DataTypes.DATE,
    },
    icNumber: {
      type: DataTypes.STRING,
    },
    drivingLicense: {
      type: DataTypes.STRING,
    },
    passportNumber: {
      type: DataTypes.STRING,
    },
    personalMobilePhoneCode: {
      type: DataTypes.STRING,
    },
    personalMobileFlagIso: {
      type: DataTypes.STRING,
    },
    sameAsPresentAddress: {
      type: DataTypes.BOOLEAN,
    },
  }, {
    sequelize,
    modelName: 'EmployeePersonalDetail',
  });

  return EmployeePersonalDetail;
};
