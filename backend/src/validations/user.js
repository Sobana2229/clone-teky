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

  withStepComplated() {
    this.field.stepComplated = z.number({
      required_error: "Please enter your Step Complated"
    }).int({ message: "Step Complated must be an integer" })
    return this
  }

  withFirstName() {
    this.field.firstName = z.string({
      message: "Please enter your first name"
    }).min(1, { message: `Please enter your first name` });
    return this
  }

  withMiddleName() {
    this.field.middleName = z.string({
      message: "Please enter your middle name"
    })
    return this
  }

  withLastName() {
    this.field.lastName = z.string({
      message: "Please enter your last name"
   }).min(1, { message: `Please enter your last name` });
    return this
  }

  withJoinDate() {
    this.field.joinDate = z.string({
      message: "Please enter your join date"
    })
    return this
  }

  withGender() {
    this.field.gender = z.string({
      message: "Please enter your gender"
    })
    return this
  }

  withWorkLocation() {
    this.field.workLocationUuid = z.string({
      message: "Please enter your work location"
    }).uuid("work location is not valid")
    return this
  }

  withDesignation() {
    this.field.designationUuid = z.string({
      message: "Please enter your designation"
    }).uuid("designation is not valid")
    return this
  }

  withDepartement() {
    this.field.departementUuid = z.string({
      message: "Please enter your departement"
    }).uuid("departement is not valid")
    return this
  }

  withEmployeeId() {
    this.field.employeeId = z.string({
      message: "Please enter your employee id"
    })
    return this
  }

  withCompanyName() {
    this.field.companyName = z.string({
      message: "Please enter your company name"
    }).min(1, { message: `Please enter your company name` });
    return this
  }

  withPhoneNumber() {
    this.field.phoneNumber = z.string({
      message: "Please enter your phone number"
    }).min(1, { message: `Please enter your phone number` });
    return this
  }

  withAgreedToTerms() {
    this.field.agreedToTerms = z.boolean({
      required_error: "Please enter your agreedToTerms"
    }).refine(val => val === true, {
      message: "You must agree to the terms"
    })
    return this
  }

  withEmail() {
    this.field.email = z.string()
      .nonempty({ message: "Please enter your email" })
      .email({ message: "Please enter a valid email" });
    return this;
  }

  withType() {
    this.field.type = z.string({
      message: "Please enter your type"
    })
    return this
  }

  withCountry() {
    this.field.country = z.number()
      .nullable()
      .refine(val => val !== null, { message: "Please enter your country" });
    return this;
  }

  withState() {
    this.field.state = z.number()
      .nullable()
      .refine(val => val !== null, { message: "Please enter your state" });
    return this;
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
