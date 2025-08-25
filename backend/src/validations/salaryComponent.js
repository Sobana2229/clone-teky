const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationSalaryComponent extends ValidationIndex {
  constructor(input = {}) {
    super("SalaryComponent", input)
  }

  withEarningName() {
    this.field.earningName = z.string({
      message: "Please enter your Earning Name"
    })
    return this
  }
  
  withNameInPayslip() {
    this.field.nameInPayslip = z.string({
      message: "Please enter your Name In Pay Slip"
    })
    return this
  }

  withCalculationType() {
    this.field.calculationType = z.string({
      message: "Please enter your Calculation Type"
    })
    return this
  }
}

module.exports = ValidationSalaryComponent
