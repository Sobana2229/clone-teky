if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { User, UserToken, Role } = require('../database/models')
const { generateOtp } = require('../../helper/otp')
const { Throw } = require('../../helper/response')
const ValidationUser = require('../validations/user')

class ServiceAuth {
  static async login(input) {
    try {
      new ValidationUser(input)
        .withEmail()
        .withPassword()
        .withRemember()
        .build()

      const { email, password, remember } = input
      const user = await User.findOne({ where: { email, status: "active" }})
      if (!user) {
        throw new Throw()
          .customCode(401)
          .customMessage("Please check your email or password, try again.")
          .build()
      }

      const isPasswordCorrect = user.comparePassword(password)
      if (!isPasswordCorrect) {
        throw new Throw()
          .customCode(401)
          .customMessage("Please check your email or password, try again.")
          .build()
      }

      const token = user.generateToken(remember)
      const checkRefreshTokenUser = await UserToken.findOne({ where: { userUuid: user.uuid }})
      if (token.refreshToken) {
        if (!checkRefreshTokenUser) {
          await UserToken.create({ userUuid: user.uuid, refresh_token: token.refreshToken });
        } else {
          await UserToken.update(
            { refresh_token: token.refreshToken },
            { where: { userUuid: user.uuid } }
          );
        }
      }

      return token
    } catch (error) {
      throw error
    }
  }

   static async logout(uuid) {
    try {
      if(uuid) {
        await UserToken.destroy({ where: { userUuid: uuid }})
      }
      return true
    } catch (error) {
      return false
    }
  }
}

module.exports = ServiceAuth