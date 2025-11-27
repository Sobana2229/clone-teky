const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationEmpoyee extends ValidationIndex {
  constructor(input = {}) {
    super("User", input)
  }

  withDateOfBirth() {
    this.field.dateOfBirth = z.string({
      message: "Please enter your Date Of Birth"
    })
    return this
  }

  withGender() {
    this.field.gender = z.string({
      message: "Please enter your Gender"
    })
    return this
  }

  withFirstName() {
    this.field.firstName = z.string({
      message: "Please enter your First Name"
    })
    return this
  }

  withLastName() {
    this.field.lastName = z.string({
      message: "Please enter your Last Name"
    })
    return this
  }

  withEmailAddress() {
    this.field.emailAddress = z.string({
      message: "Please enter your Email Address"
    })
    return this
  }

  withDepartement() {
    this.field.departementUuid = z.string({
      message: "Please enter your Departement"
    })
    return this
  }

  withWorkLocation() {
    this.field.workLocationUuid = z.string({
      message: "Please enter your Locations"
    })
    return this
  }

  withDesignation() {
    this.field.designationUuid = z.string({
      message: "Please enter your Designation"
    })
    return this
  }

  withDateOfJoining() {
    this.field.dateOfJoining = z.string({
      message: "Please enter your Date Of Joining"
    })
    return this
  }

  withRole() {
    this.field.roleUuid = z.string({
      message: "Please enter your Role"
    })
    return this
  }
  
  withEmploymentType() {
    this.field.employmentTypeUuid = z.string({
      message: "Please enter your Employment Type"
    })
    return this
  }

  withEmployeeStatus() {
    this.field.employeeStatus = z.string({
      message: "Please enter your Employee Status"
    })
    return this
  }

  // ✅ Commented out - About Me validation disabled (user request)
  // withAboutMe() {
  //   this.field.aboutMe = z.string({
  //     message: "Please enter your About Me"
  //   })
  //   return this
  // }

  withIcNumber() {
    this.field.icNumber = z.string({
      message: "Please enter your IC Number"
    })
    return this
  }

  withDrivingLicense() {
    this.field.drivingLicense = z.string({
      message: "Please enter your Driving License"
    })
    return this
  }

  withPassportNumber() {
    this.field.passportNumber = z.string({
      message: "Please enter your Passport Number"
    })
    return this
  }

  withPhoneNumber() {
    this.field.phoneNumber = z.string({
      message: "Please enter your Work Phone No 1"
    })
    return this
  }

  withPersonalMobile() {
    this.field.personalMobile = z.string({
      message: "Please enter your Personal Mobile"
    })
    return this
  }

  withPresentAddressLine1() {
    this.field.presentAddressLine1 = z.string({
      message: "Please enter your Present Address Line 1"
    })
    return this
  }

  withPresentCity() {
    this.field.presentCityUuid = z.number({
      message: "Please enter your Present City"
    })
    return this
  }

  withPresentState() {
    this.field.presentStateUuid = z.number({
      message: "Please enter your Present State"
    })
    return this
  }

  withPresentCountry() {
    this.field.presentCountryUuid = z.number({
      message: "Please enter your Present Country"
    })
    return this
  }

  withPresentPostCode() {
    this.field.presentPostcode = z.string({
      message: "Please enter your Present Post Code"
    })
    return this
  }

  withPermanentAddressLine1() {
    this.field.permanentAddressLine1 = z.string({
      message: "Please enter your Permanent Address Line 1"
    })
    return this
  }

  // ✅ Commented out - Permanent address validation disabled (user request)
  // withPermanentCity() {
  //   this.field.permanentCityUuid = z.number({
  //     message: "Please enter your Permanent City"
  //   })
  //   return this
  // }

  // withPermanentState() {
  //   this.field.permanentStateUuid = z.number({
  //     message: "Please enter your Permanent State"
  //   })
  //   return this
  // }

  // withPermanentCountry() {
  //   this.field.permanentCountryUuid = z.number({
  //     message: "Please enter your Permanent Country"
  //   })
  //   return this
  // }

  withPermanentPostCode() {
    this.field.permanentPostcode = z.string({
      message: "Please enter your Permanent Post Code"
    })
    return this
  }
}

module.exports = ValidationEmpoyee
