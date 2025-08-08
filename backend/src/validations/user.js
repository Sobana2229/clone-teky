const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationUser extends ValidationIndex {
  constructor(input = {}) {
    super("User", input)
  }

  withName() {
    this.field.name = z.string({
      message: "Please enter your name"
    })
    return this
  }

  withPhoneNumber() {
    this.field.phoneNumber = z.string({
      message: "Please enter your phone number"
    })
    return this
  }

  withUsername() {
    this.field.username = z.string({
      message: "Please enter your username"
    })
    return this
  }

  withEmail() {
    this.field.email = z.string({
      message: "Please enter your email"
    })
    return this
  }

  withPassword() {
    this.field.password = z.string({
      message: "Please enter your password"
    })
    return this
  }

  withConfirmPassword() {
    this.field.confirmPassword = z.string({
      message: "Please enter your confirm password"
    })
    return this
  }

  withRemember() {
    this.field.remember = z.boolean({
      message: "Remember field must be boolean"
    }).optional() //if optional, we just send a "developer" message, not an "user" message
    return this
  }

  withOtp() {
    this.field.otp = z.string({
      message: "Please enter your otp"
    })
    return this
  }

  withRole() {
    this.field.roleUuid = z.string({
      message: "Please enter your role"
    }).uuid("Role is not valid")
    return this
  }
}

module.exports = ValidationUser
