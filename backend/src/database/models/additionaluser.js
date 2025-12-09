'use strict';
const {
  Model
} = require('sequelize');
const { encode, compare } = require('../../../helper/crypto');
const { sign } = require('../../../helper/jwt');

module.exports = (sequelize, DataTypes) => {
  class AdditionalUser extends Model {
    static associate(models) {
      AdditionalUser.belongsTo(models.Organizations, { foreignKey: 'organizationUuid', as: 'organizationDetail' });
      AdditionalUser.belongsTo(models.Role, { foreignKey: 'roleUuid', as: 'role' });
      AdditionalUser.belongsTo(models.Employee, { foreignKey: 'employeeUuid' });
    }

    comparePassword(password) {
      return compare(password, this.password);
    }

    generateToken(remember = false) {
      const accessToken = sign({ uuid: this.uuid }, "30d");
      const refreshToken = sign({ uuid: this.uuid }, '72h', process.env.JWT_REFRESH_SECRET);
      return {
        accessToken,
        ...(remember && { refreshToken })
      };
    }

    static generateAdditionalUserId() {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = '';
      for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    }
  }

  AdditionalUser.init({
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
    },
    name: {
      type: DataTypes.STRING,
    },
    email: {
      type: DataTypes.STRING,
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
            throw new Error("Password must contain at least one lowercase letter");
          }
        },
        hasUpperCase(password) {
          if(!/[A-Z]/.test(password)) {
            throw new Error("Password must contain at least one uppercase letter");
          }
        },
        hasNumber(password) {
          if(!/\d/.test(password)) {
            throw new Error("Password must contain at least one number");
          }
        },
        hasSpecialCharacter(password) {
          if(!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            throw new Error("Password must contain at least one special character");
          }
        }
      }
    },
    roleUuid: {
      type: DataTypes.UUID,
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
    },
    isRegisterDone: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    additionalUserId: {
      type: DataTypes.STRING,
      defaultValue() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
      }
    },
  }, {
    sequelize,
    modelName: 'AdditionalUser',
  });

  // Hooks for password encoding before save
  AdditionalUser.addHook('beforeCreate', async (user, _options) => {
    user.password = encode(user.password);
  });

  AdditionalUser.addHook('beforeUpdate', async (user, _options) => {
    if (user.changed('password') && user.password) {
      user.password = encode(user.password);
    }
    _options.validate = false;
  });

  // Example unique email validation on create
  AdditionalUser.addHook('beforeCreate', async (user) => {
    const { ValidationError } = require('sequelize');
    const existsEmail = await AdditionalUser.findOne({
      where: {
        organizationUuid: user.organizationUuid,
        email: user.email,
      }
    });
    if (existsEmail) {
      throw new ValidationError(`Email '${user.email}' already exists in this organization`, [
        {
          message: `Email '${user.email}' already exists in this organization`,
          type: 'unique violation',
          path: 'email',
          value: user.email
        }
      ]);
    }
  });

  // Unique email validation on update
  AdditionalUser.addHook('beforeUpdate', async (user) => {
    const { ValidationError } = require('sequelize');
    if (user.changed('email')) {
      const existsEmail = await AdditionalUser.findOne({
        where: {
          organizationUuid: user.organizationUuid,
          email: user.email,
          uuid: { [sequelize.Sequelize.Op.ne]: user.uuid }
        }
      });
      if (existsEmail) {
        throw new ValidationError(`Email '${user.email}' already exists in this organization`, [
          {
            message: `Email '${user.email}' already exists in this organization`,
            type: 'unique violation',
            path: 'email',
            value: user.email
          }
        ]);
      }
    }
  });

  return AdditionalUser;
};
