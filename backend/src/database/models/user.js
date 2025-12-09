"use strict";
if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['../../../.env']})
}
const { Model } = require("sequelize");
const { encode, compare, generate8Chars } = require("../../../helper/crypto");
const { sign } = require("../../../helper/jwt");
const crypto = require('crypto');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.belongsTo(models.Role, {
        foreignKey: 'roleUuid',
        as: 'role'
      })

      User.belongsTo(models.Country, { foreignKey: 'countryId' });
      User.belongsTo(models.State, { foreignKey: 'stateId' });
      User.hasOne(models.UserOrganizations, { 
        foreignKey: 'userUuid',
        as: 'organization'
      });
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

    static generateUserId() {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      let result = '';
      for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return result;
    }
  }

  User.init(
    {
      uuid: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4
      },
      name: {
        type: DataTypes.STRING,
        defaultValue: `user${crypto.randomBytes(3).toString('hex')}`,
        allowNull: false,
        validate: {
          notNull: {
            msg: "Please enter your name"
          },
          notEmpty: {
            msg: "Please enter your name"
          },
        }
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
          msg: "Email already exists"
        },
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
      otp: {
        type: DataTypes.JSON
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
            msg: "Status field only accepts 'active' or 'inactive"
          }
        }
      },
      countryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: { msg: "Country is required" }
        }
      },
      stateId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: { msg: "State is required" }
        }
      },
      phoneNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
            msg: "Phone number already exists"
        },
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
      },
      isRegisterDone: {
        type: DataTypes.BOOLEAN,
        allowNull: false
      },
      userId: {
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
    },
    {
      sequelize,
      modelName: "User",
    }
  );
  User.addHook("beforeCreate", async (user, _options) => {
    user.password = encode(user.password);
    user.SkuId = generate8Chars();
  });
  User.addHook("beforeUpdate", (user, _options) => {
    if(user.password) {
      user.password = encode(user.password);
    }
    _options.validate = false
  });
  return User;
};