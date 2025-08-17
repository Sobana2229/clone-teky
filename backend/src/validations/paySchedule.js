const { z } = require("zod")
const ValidationIndex = require(".")

class ValidationPaySchedule extends ValidationIndex {
  constructor(input = {}) {
    super("PaySchedule", input)
  }

  withWorkDays() {
    this.field.workDays = z.preprocess(
      (val) => {
        if (!val) return []
        if (typeof val === "string") return [val]
        return val
      },
      z.array(
        z.enum(["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], {
          invalid_type_error: "Each workDay must be a valid weekday (SUN–SAT)"
        })
      )
      .min(1, { message: "Work Days is required and cannot be empty" })
    )
    return this
  }

  withSalaryCalculation() {
    this.field.salaryCalculation = z.string({
      required_error: "Salary Calculation is required",
      invalid_type_error: "Salary Calculation must be a string"
    }).min(1, { message: "Salary Calculation cannot be empty" })
    return this
  }

  withPayOn() {
    this.field.payOn = z.string({
      required_error: "payOn is required",
      invalid_type_error: "payOn must be a string"
    }).min(1, { message: "payOn cannot be empty" })
    return this
  }

  withStartMonth() {
    this.field.startMonth = z.string({
      required_error: "Start payroll is required",
      invalid_type_error: "Start payroll must be a string"
    }).min(1, { message: "Start payroll cannot be empty" })
    return this
  }
}

module.exports = ValidationPaySchedule
