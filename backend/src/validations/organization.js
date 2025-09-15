const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationOrganization extends ValidationIndex {
  constructor(input = {}) {
    super("Organizations", input)
  }

  withName(type) {
    this.field.name = z.string({
      message: `Please enter your ${type} name`
    }).min(1, { message: `Please enter your ${type} name` });
    return this
  }

  withBankAccountName() {
    this.field.bankAccountName = z.string({
      message: `Please enter your Bank Account Name`
    }).min(1, { message: `Please enter your Bank Account Name` });
    return this
  }

   withBankAccountNumber() {
    this.field.bankAccountNumber = z.string({
      message: `Please enter your Bank Account Number`
    }).min(1, { message: `Please enter your Bank Account Number` });
    return this
  }

  withWebsite() {
    this.field.website = z.string({
      message: `Please enter your website`
    }).min(1, { message: `Please enter your website` });
    return this
  }

  withCompanyEmail() {
    this.field.companyEmail = z.string({
      message: `Please enter your Company Email`
    }).min(1, { message: `Please enter your Company Email` });
    return this
  }

  withCompanyPhone() {
    this.field.companyPhone = z.string({
      message: `Please enter your Company Phone`
    }).min(1, { message: `Please enter your Company Phone` });
    return this
  }

  withPhoneCode() {
    this.field.phoneCode = z.string({
      message: `Please enter your Phone Code`
    }).min(1, { message: `Please enter your Phone Code` });
    return this
  }

  withFlagIso() {
    this.field.flagIso = z.string({
      message: `Please enter your Flag Iso`
    }).min(1, { message: `Please enter your Flag Iso` });
    return this
  }
  
  withDateFormat() {
    this.field.dateFormat = z.string({
      message: `Please enter your Date Format`
    }).min(1, { message: `Please enter your Date Format` });
    return this
  }

  withCityUpdate() {
    this.field.city = z.string({
      message: `Please enter your city`
    }).min(1, { message: `Please enter your city` });
    return this
  }

  withStateUpdate() {
    this.field.state = z.string({
      message: `Please enter your state`
    }).min(1, { message: `Please enter your state` });
    return this
  }

  withDepartmentCode() {
    this.field.departmentCode = z.string({
      message: `Please enter your Department Code`
    }).min(1, { message: `Please enter your Department Code` });
    return this
  }

  withDescription() {
    this.field.description = z.string({
      message: `Please enter your Department Description`
    }).max(250, { message: "Department Description must not exceed 250 characters" });
    return this
  }

  withWorkLocationName(type) {
    this.field.workLocationName = z.string({
      message: `Please enter your work location name`
    }).min(1, { message: `Please enter your work location name` });
    return this
  }

  withAddressLine1() {
    this.field.addressLine1 = z.string({
      message: "Please enter your address line 1"
    }).min(1, { message: "Please enter your address line 1" });
    return this
  }

  withBusinessLocation() {
    this.field.businessLocation = z.union([
      z.number().int({ message: "business location must be an integer" }),
      z.null()
    ]).refine(val => val !== null, {
      message: "Please enter your business location"
    })
    return this
  }

  withCity() {
    this.field.city = z.union([
      z.number().int({ message: "city must be an integer" }),
      z.null()
    ]).refine(val => val !== null, {
      message: "Please enter your city"
    })
    return this
  }

  withHasRunPayroll() {
    this.field.hasRunPayroll = z.string({
      message: "Please select an option for payroll"
    }).min(1, { message: "Please select an option for payroll" })
    return this
  }

  withIndustry() {
    this.field.industry = z.string({
      required_error: "Please enter your industry"
    }).min(1, { message: "Please enter your industry" });
    return this
  }

  withPincode() {
    this.field.pincode = z.string({
      message: "Please enter your pincode"
    }).min(1, { message: "Please enter your pincode" });
    return this
  }

  withState() {
    this.field.state = z.union([
      z.number().int({ message: "state must be an integer" }),
      z.null()
    ]).refine(val => val !== null, {
      message: "Please enter your state"
    })
    return this
  }
}

module.exports = ValidationOrganization