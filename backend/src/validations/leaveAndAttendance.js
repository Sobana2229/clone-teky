const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationLeaveAndAttendance extends ValidationIndex {
  constructor(input = {}) {
    super("Holiday", input)
  }

  withName(type) {
    this.field[`${type}Name`] = z.string({
      required_error: `Please enter your ${type} name`
    }).min(1, { message: `Please enter your ${type} name` });
    return this
  }

  withStartDate(type) {
    this.field[type == "holiday" ? "startDate" : "fromTime"] = z.string({
      required_error: `Please enter your ${type} start date`
    }).min(1, { message: `Please enter your ${type} start time` });
    return this
  }

  withEndDate(type) {
    this.field[type == "holiday" ? "endDate" : "toTime"]  = z.string({
      required_error: `Please enter your ${type} end date`
    }).min(1, { message: `Please enter your ${type} end date` });
    return this
  }

  withWorkLocation(type) {
    this.field.workLocation = z.array(
      z.string({
        required_error: `Please select at least one ${type} location`
      })
    ).min(1, { message: `Please select at least one ${type} location` });
    return this
  }
}

module.exports = ValidationLeaveAndAttendance