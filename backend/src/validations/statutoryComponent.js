const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationStatutoryComponent extends ValidationIndex {
  constructor(input = {}) {
    super("StatutoryComponentSpk", input)
  }

  withTapAccountNo() {
    this.field.tapNumber = z.string({
      required_error: `Please enter TAP Account No`
    }).min(1, { message: `Please enter TAP Account No` })
    return this
  }

  withScpAccountNo() {
    this.field.scpNumber = z.string({
      required_error: `Please enter SCP Account No`
    }).min(1, { message: `Please enter SCP Account No` })
    return this
  }

  withDeductionCycle() {
    this.field.deductionCycle = z.enum(["Monthly", "Quarterly", "Yearly"], {
      required_error: `Please select Tax Payment Frequency`
    })
    return this
  }
}

module.exports = ValidationStatutoryComponent
