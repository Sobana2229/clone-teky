const { Request } = require("../../helper/request")
const { Response } = require("../../helper/response");
const ServiceEmployee = require("../service/employee");
const ServiceEmployeePortal = require("../service/employeePortal");
const ServicePayrun = require("../service/payrun");

class ControllerEmployeePortal {
  static async get(req, res, next) {
    try {
      const { organizationsUuid, uuid: employeeUuid } = req.auth
      const { type, uuid } = req.params
      const { limit, page, year, period } = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      let response;
      if(type === "reimbursement"){
        if(uuid){
          response = await ServiceEmployeePortal.getOne(organizationsUuid, employeeUuid, type, uuid)
        }else{
          response = await ServiceEmployeePortal.get(organizationsUuid, employeeUuid, type)
        }
      } else if (type === "salary-structure"){
        response = await ServiceEmployee.getSalaryDetail(organizationsUuid, employeeUuid, year)
      } else if (type === "payslip-employee"){
        const yearParam = year ? (typeof year === 'string' ? parseInt(year, 10) : parseInt(year)) : null;
        response = await ServicePayrun.getNextMonth(organizationsUuid, pagination, employeeUuid, yearParam, uuid, req.auth, period);
      } else if (type?.toLowerCase().includes("list")) {
        response = await ServiceEmployeePortal.list(organizationsUuid, employeeUuid, pagination, type, period)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async create(req, res, next) {
    try {
      const { organizationsUuid, uuid } = req.auth
      const { type } = req.params
      let response;
      if(type === "reimbursement"){
        response = await ServiceEmployeePortal.create(req.body, organizationsUuid, uuid, req)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async modify(req, res, next) {
    try {
      const { organizationsUuid, uuid: employeeUuid } = req.auth
      const { type, uuid } = req.params
      const response = await ServiceEmployeePortal.modify(req.body, organizationsUuid, employeeUuid, type, uuid, req)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerEmployeePortal