const { z } = require("zod");

class ValidationIndex {
  constructor(model, input = {}) {
    this.field = {};
    this.input = input;
    this.model = model;
  }

  withUuid() {
    this.field.uuid = z.string({
      message: `Please enter your ${this.model.toLowerCase()}`
    }).uuid(`${this.model} is not valid`)
    return this
  }

  build(strict = false) {
    if(strict) {
      return z.object(this.field).strict().parse(this.input);
    }
    return z.object(this.field).parse(this.input);
  }
}

module.exports = ValidationIndex