'use strict';
const {
  Model
} = require('sequelize');
const { encode, compare } = require("../../../helper/crypto");

module.exports = (sequelize, DataTypes) => {
  class RegisterOtp extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
    comparePassword(otp) {
      return compare(otp, this.otp)
    }

    async prepareForDelete(transaction = null) {
      const timestamp = new Date().getTime();
      const originalEmail = this.email;
      const originalPhone = this.phoneNumber;
      
      await this.update({
        email: `deleted_${timestamp}_${originalEmail}`,
        phoneNumber: `deleted_${timestamp}_${originalPhone}`
      }, { 
        transaction,
        validate: false
      });
      
      return { originalEmail, originalPhone };
    }
  }
  RegisterOtp.init({
    uuid: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4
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
    otp: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter otp"
        },
        notEmpty: {
          msg: "Please enter otp"
        }
      }
    },
    type: {
      type: DataTypes.ENUM('user', 'employee'),
      defaultValue: 'employee',
      allowNull: false,
      validate: {
        notNull: {
          msg: "Please enter your type"
        },
        notEmpty: {
          msg: "Please enter your type"
        },
        isIn: {
          args: [["user", "employee"]],
          msg: "Status field only accepts 'user' or 'employee"
        }
      }
    },
  }, {
    sequelize,
    modelName: 'RegisterOtp',
  });
  RegisterOtp.addHook("beforeCreate", async (user, _options) => {
    user.otp = encode(user.otp);
  });
  RegisterOtp.addHook("beforeBulkUpdate", (user, _options) => {
    if (user.attributes && user.attributes.otp) {
      user.attributes.otp = encode(user.attributes.otp);
    }
  });
  return RegisterOtp;
};