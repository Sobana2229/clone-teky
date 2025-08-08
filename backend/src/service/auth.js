if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}

const { User, Token, Role } = require('../database/models')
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
      if(token.refreshToken) {
        await Token.create({ refresh_token: token.refreshToken })
      }

      return token
    } catch (error) {
      throw error
    }
  }
}

module.exports = ServiceAuth