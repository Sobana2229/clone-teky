const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationSenderEmailPreference extends ValidationIndex {
  constructor(input = {}) {
    super("senderEmailPreference", input)
  }

  withName() {
    this.field.name = z.string({
      required_error: `Please enter your name`
    }).min(1, { message: `Please enter your name` });
    return this
  }

  withEmail() {
    this.field.email = z.string({
      required_error: `Please enter your email`
    }).min(1, { message: `Please enter your email` });
    return this
  }
}

module.exports = ValidationSenderEmailPreference