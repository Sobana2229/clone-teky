const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationTax extends ValidationIndex {
  constructor(input = {}) {
    super("Tax", input)
  }

  // ========== COMPANY ==========
  withRocNumber() {
    this.field.rocNumber = z.string({
      required_error: `Please enter Roc Number`
    }).min(1, { message: `Please enter Roc Number` });
    return this
  }

  withIncorporationDate() {
    this.field.incorporationDate = z.string({
      required_error: `Please enter Incorporation Date`
    }).min(1, { message: `Please enter Incorporation Date` })
    return this
  }

  withTapAccountNo() {
    this.field.tapAccountNo = z.string({
      required_error: `Please enter TAP Account No`
    }).min(1, { message: `Please enter TAP Account No` })
    return this
  }

  withScpAccountNo() {
    this.field.scpAccountNo = z.string({
      required_error: `Please enter SCP Account No`
    }).min(1, { message: `Please enter SCP Account No` })
    return this
  }

  withTaxPaymentFrequency() {
    this.field.taxPaymentFrequency = z.enum(["Monthly", "Quarterly", "Yearly"], {
      required_error: `Please select Tax Payment Frequency`
    })
    return this
  }

  // ========== INDIVIDUAL ==========
  withIeNumber() {
    this.field.ieNumber = z.string({
      required_error: `Please enter IE Number`
    }).min(1, { message: `Please enter IE Number` });
    return this
  }

  withRegisterDate() {
    this.field.registerDate = z.string({
      required_error: `Please enter Register Date`
    }).min(1, { message: `Please enter Register Date` });
    return this
  }

  withIndividualEmployerName() {
    this.field.individualEmployerName = z.string({
      required_error: `Please enter Individual Employer Name`
    }).min(1, { message: `Please enter Individual Employer Name` });
    return this
  }

  withDeductorName() {
    this.field.deductorName = z.string({
      required_error: `Please enter Deductor Name Name`
    }).min(1, { message: `Please enter Deductor Name Name` });
    return this
  }

  withDeductorIdNumber() {
    this.field.deductorIdNumber = z.union([
      z.number().int({ message: "business location must be an integer" }),
      z.null()
    ]).refine(val => val !== null, {
      message: "Please enter your business location"
    })
    return this
  }

  withDeductorDesignation() {
    this.field.deductorDesignation = z.string({
      required_error: `Please enter Deductor Designation Name`
    }).min(1, { message: `Please enter Deductor Designation Name` });
    return this
  }

  withCompanyAll() {
    return this
      .withRocNumber()
      .withIncorporationDate()
      .withTapAccountNo()
      .withScpAccountNo()
      .withTaxPaymentFrequency()
      // .withDeductorName()
      // .withDeductorIdNumber()
      // .withDeductorDesignation()
  }

  withIndividualAll() {
    return this
      .withIeNumber()
      .withRegisterDate()
      .withTapAccountNo()
      .withScpAccountNo()
      .withTaxPaymentFrequency()
      .withIndividualEmployerName()
      // .withDeductorName()
      .withDeductorIdNumber()
      // .withDeductorDesignation()
  }
}

module.exports = ValidationTax
