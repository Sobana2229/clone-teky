const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationLeaveAndAttendance extends ValidationIndex {
  constructor(input = {}) {
    super("Holiday", input)
  }

  withHolidayName(type) {
    this.field.holidayName = z.string({
      required_error: `Please enter your ${type} name`
    }).min(1, { message: `Please enter your ${type} name` });
    return this
  }

  withStartDate(type) {
    this.field.startDate = z.coerce.date({
      required_error: `Please enter your ${type} start date`
    });
    return this
  }

  withEndDate(type) {
    this.field.endDate = z.coerce.date({
      required_error: `Please enter your ${type} end date`
    });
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