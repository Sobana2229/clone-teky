'use strict';
const {
  Model
} = require('sequelize');
const { encode, compare } = require("../../../helper/crypto");
const { sign } = require("../../../helper/jwt");
module.exports = (sequelize, DataTypes) => {
  class Employee extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Employee.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      Employee.belongsTo(models.WorkLocation, { foreignKey: 'workLocationUuid' });
      Employee.belongsTo(models.Role, {
        foreignKey: 'roleUuid',
        as: 'role'
      });
      Employee.belongsTo(models.Departement, { foreignKey: 'departementUuid' });
      Employee.belongsTo(models.Designation, { foreignKey: 'designationUuid' });
      Employee.hasOne(models.EmployeePersonalDetail, { foreignKey: 'employeeUuid' });
      Employee.hasOne(models.SalaryDetail, { foreignKey: 'employeeUuid' });
      Employee.hasMany(models.AttendanceEmployee, { foreignKey: 'employeeUuid' });
      Employee.hasOne(models.AttendanceAndUser, { foreignKey: 'employeeUuid' });
      Employee.hasOne(models.EmployeeCompletionStatus, { foreignKey: 'employeeUuid', as: 'EmployeeCompletionStatus' });
    }

    comparePassword(password) {
      return compare(password, this.password)
    }

    generateToken(remember = false) {
      const accessToken = sign({ uuid: this.uuid }, "30d")
      const refreshToken = sign({ uuid: this.uuid }, '72h', process.env.JWT_REFRESH_SECRET)
      return {
        accessToken,
        ...(remember && { refreshToken })
      }
    }
  }
  Employee.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: "First name is required" },
        notEmpty: { msg: "First name cannot be empty" }
      }
    },
    middleName: {
      type: DataTypes.STRING,
    },
    lastName: {
      type: DataTypes.STRING,
    },
    joinDate: {
      type: DataTypes.DATE,
      allowNull: false,
      validate: {
        notNull: { msg: "Join Date is required" },
        notEmpty: { msg: "Join Date cannot be empty" }
      }
    },
    phoneNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your phone number"
        },
        notEmpty: {
          msg: "Please enter your phone number"
        }
      }
    },
    phoneCode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    flagIso: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      defaultValue: 'other',
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your gender"
        },
        notEmpty: {
          msg: "Please enter your gender"
        },
        isIn: {
          args: [['male', 'female', 'other']],
          msg: "Gender field only accepts 'male', 'female' or 'other'"
        }
      }
    },
    workLocationUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "Work Location is required" }
      }
    },
    designationUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "Designation is required" }
      }
    },
    departementUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: { msg: "Departement is required" }
      }
    },
    isEnablePortalAccess: {
      type: DataTypes.BOOLEAN,
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your status"
        },
        notEmpty: {
          msg: "Please enter your status"
        },
        isIn: {
          args: [["active", "inactive"]],
          msg: "Status field only accepts 'active' or 'inactive'"
        }
      }
    },
    employeeId: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your employee ID"
        },
        notEmpty: {
          msg: "Please enter your employee ID"
        }
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your email"
        },
        notEmpty: {
          msg: "Please enter your email"
        },
        isEmail: {
          msg: "Please enter a valid email"
        }
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your password"
        },
        notEmpty: {
          msg: "Please enter your password"
        },
        len: {
          args: [8],
          msg: "Password must contain at least 8 characters"
        },
        hasLowerCase(password) {
          if(!/[a-z]/.test(password)) {
            throw new Error("Password must contain at least one lowercase letter")
          }
        },
        hasUpperCase(password) {
          if(!/[A-Z]/.test(password)) {
            throw new Error("Password must contain at least one uppercase letter")
          }
        },
        hasNumber(password) {
          if(!/\d/.test(password)) {
            throw new Error("Password must contain at least one number")
          }
        },
        hasSpecialCharacter(password) {
          if(!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            throw new Error("Password must contain at least one special character")
          }
        }
      }
    },
    roleUuid: {
      type: DataTypes.UUID,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your role"
        },
        notEmpty: {
          msg: "Please enter your role"
        }
      },
      references: {
        model: 'Role',
        key: 'uuid'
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
    stepComplated: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your Step Complated"
        },
        notEmpty: {
          msg: "Please enter your Step Complated"
        }
      },
    },
    citizenCategory: {
      type: DataTypes.STRING,
    },
    icType: {
      type: DataTypes.STRING,
    },
    spkAccountNumber: {
      unique: true,
      type: DataTypes.STRING,
    },
    isStatutoryComponents: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    phoneNumber2: {
      type: DataTypes.STRING,
    },

    // new
    workPhone1PhoneCode: {
      type: DataTypes.STRING,
    },
    workPhone1FlagIso: {
      type: DataTypes.STRING,
    },
    workPhone2PhoneCode: {
      type: DataTypes.STRING,
    },
    workPhone2FlagIso: {
      type: DataTypes.STRING,
    },
  }, {
    sequelize,
    modelName: 'Employee',
  });

  Employee.addHook("beforeCreate", async (employee, _options) => {
    employee.password = encode(employee.password);
  });

  Employee.addHook("beforeUpdate", async (employee, _options) => {
    if(employee.changed('password') && employee.password) {
      employee.password = encode(employee.password);
    }
    _options.validate = false
  });

  Employee.addHook('beforeCreate', async (employee) => {
    const { ValidationError } = require('sequelize');
    const existsEmail = await Employee.findOne({
      where: {
        organizationUuid: employee.organizationUuid,
        email: employee.email
      }
    });

    if (existsEmail) {
      throw new ValidationError(`Email '${employee.email}' already exists in this organization`, [
        {
          message: `Email '${employee.email}' already exists in this organization`,
          type: 'unique violation',
          path: 'email',
          value: employee.email
        }
      ]);
    }

    const existsEmployeeId = await Employee.findOne({
      where: {
        organizationUuid: employee.organizationUuid,
        employeeId: employee.employeeId
      }
    });

    if (existsEmployeeId) {
      throw new ValidationError(`Employee ID '${employee.employeeId}' already exists in this organization`, [
        {
          message: `Employee ID '${employee.employeeId}' already exists in this organization`,
          type: 'unique violation',
          path: 'employeeId',
          value: employee.employeeId
        }
      ]);
    }

    const existsPhone = await Employee.findOne({
      where: {
        organizationUuid: employee.organizationUuid,
        phoneNumber: employee.phoneNumber
      }
    });

    if (existsPhone) {
      throw new ValidationError(`Phone number '${employee.phoneNumber}' already exists in this organization`, [
        {
          message: `Phone number '${employee.phoneNumber}' already exists in this organization`,
          type: 'unique violation',
          path: 'phoneNumber',
          value: employee.phoneNumber
        }
      ]);
    }

    if (employee.spkAccountNumber) {
      const existsSpkAccount = await Employee.findOne({
        where: {
          organizationUuid: employee.organizationUuid,
          spkAccountNumber: employee.spkAccountNumber
        }
      });

      if (existsSpkAccount) {
        throw new ValidationError(`SPK Account Number '${employee.spkAccountNumber}' already exists in this organization`, [
          {
            message: `SPK Account Number '${employee.spkAccountNumber}' already exists in this organization`,
            type: 'unique violation',
            path: 'spkAccountNumber',
            value: employee.spkAccountNumber
          }
        ]);
      }
    }
  });

  Employee.addHook('beforeUpdate', async (employee) => {
    const { ValidationError } = require('sequelize');
    if (employee.changed('email')) {
      const existsEmail = await Employee.findOne({
        where: {
          organizationUuid: employee.organizationUuid,
          email: employee.email,
          uuid: { [sequelize.Sequelize.Op.ne]: employee.uuid }
        }
      });

      if (existsEmail) {
        throw new ValidationError(`Email '${employee.email}' already exists in this organization`, [
          {
            message: `Email '${employee.email}' already exists in this organization`,
            type: 'unique violation',
            path: 'email',
            value: employee.email
          }
        ]);
      }
    }

    if (employee.changed('employeeId')) {
      const existsEmployeeId = await Employee.findOne({
        where: {
          organizationUuid: employee.organizationUuid,
          employeeId: employee.employeeId,
          uuid: { [sequelize.Sequelize.Op.ne]: employee.uuid }
        }
      });

      if (existsEmployeeId) {
        throw new ValidationError(`Employee ID '${employee.employeeId}' already exists in this organization`, [
          {
            message: `Employee ID '${employee.employeeId}' already exists in this organization`,
            type: 'unique violation',
            path: 'employeeId',
            value: employee.employeeId
          }
        ]);
      }
    }

    if (employee.changed('phoneNumber')) {
      const existsPhone = await Employee.findOne({
        where: {
          organizationUuid: employee.organizationUuid,
          phoneNumber: employee.phoneNumber,
          uuid: { [sequelize.Sequelize.Op.ne]: employee.uuid }
        }
      });

      if (existsPhone) {
        throw new ValidationError(`Phone number '${employee.phoneNumber}' already exists in this organization`, [
          {
            message: `Phone number '${employee.phoneNumber}' already exists in this organization`,
            type: 'unique violation',
            path: 'phoneNumber',
            value: employee.phoneNumber
          }
        ]);
      }
    }

    if (employee.changed('spkAccountNumber') && employee.spkAccountNumber) {
      const existsSpkAccount = await Employee.findOne({
        where: {
          organizationUuid: employee.organizationUuid,
          spkAccountNumber: employee.spkAccountNumber,
          uuid: { [sequelize.Sequelize.Op.ne]: employee.uuid }
        }
      });

      if (existsSpkAccount) {
        throw new ValidationError(`SPK Account Number '${employee.spkAccountNumber}' already exists in this organization`, [
          {
            message: `SPK Account Number '${employee.spkAccountNumber}' already exists in this organization`,
            type: 'unique violation',
            path: 'spkAccountNumber',
            value: employee.spkAccountNumber
          }
        ]);
      }
    }
  });

  return Employee;
};