const { z } = require('zod')
const ValidationIndex = require('.')

class ValidationLoan extends ValidationIndex {
  constructor(input = {}) {
    super("LoanName", input)
  }

  withName() {
    this.field.name = z.string({
      message: "Please enter your name"
    }).min(1, { message: "Name is required" })
    return this
  }

  withPerquisiteRate() {
    this.field.perquisiteRate = z.string({
      message: "Please enter your perquisiteRate"
    }).min(1, { message: "Name is required" })
    return this
  }

  withDisbursementDate() {
    this.field.disbursementDate = z.string({
      message: "Please enter your Disbursement Date"
    }).min(1, { message: "Disbursement Date is required" })
    return this
  }

  withEmployeeUuid() {
    this.field.employeeUuid = z.string({
      message: "Please enter your employee"
    }).min(1, { message: "employee is required" })
    return this
  }

  withLoanAmount() {
    this.field.loanAmount = z.string({
      message: "Please enter your Loan Amount"
    }).min(1, { message: "Loan Amount is required" })
    return this
  }

  withLoanNameUuid() {
    this.field.loanNameUuid = z.string({
      message: "Please enter your Loan Name"
    }).min(1, { message: "Loan Name is required" })
    return this
  }

  withPerquisiteRate() {
    this.field.perquisiteRate = z.string({
      message: "Please enter your Perquisite Rate"
    }).min(1, { message: "Perquisite Rate is required" })
    return this
  }

  withReason() {
    this.field.reason = z.string({
      message: "Please enter your Reason"
    }).min(1, { message: "Reason is required" })
    return this
  }

  withPayslipName() {
    this.field.payslipName = z.string({
      message: "Please enter your Payslip Name"
    }).min(1, { message: "Payslip Name is required" })
    return this
  }
}

module.exports = ValidationLoan
