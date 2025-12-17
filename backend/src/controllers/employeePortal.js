const { Request } = require("../../helper/request")
const { Response } = require("../../helper/response");
const ServiceEmployee = require("../service/employee");
const ServiceEmployeePortal = require("../service/employeePortal");
const ServicePayrun = require("../service/payrun");

class ControllerEmployeePortal {
  static async get(req, res, next) {
    try {
      const { organizationsUuid, uuid: employeeUuidFromAuth } = req.auth
      const { type, uuid } = req.params
      const { limit, page, year, period, employeeUuid: employeeUuidFromQuery } = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      
      // Check if from admin (has employeeUuid in query) or employee portal (from req.auth)
      const targetEmployeeUuid = employeeUuidFromQuery || employeeUuidFromAuth;
      
      let response;
      if(type === "reimbursement"){
        if(uuid){
          response = await ServiceEmployeePortal.getOne(organizationsUuid, targetEmployeeUuid, type, uuid)
        }else{
          response = await ServiceEmployeePortal.get(organizationsUuid, targetEmployeeUuid, type)
        }
      } else if (type === "salary-structure"){
        response = await ServiceEmployee.getSalaryDetail(organizationsUuid, targetEmployeeUuid, year)
      } else if (type === "payslip-employee"){
        const yearParam = year ? (typeof year === 'string' ? parseInt(year, 10) : parseInt(year)) : null;
        // If uuid from path is provided (admin viewing employee payslips), use it as the target employee
        // Pass null for uuid parameter so getNextMonth enters the payslips branch
        const payslipEmployeeUuid = uuid || targetEmployeeUuid;
        response = await ServicePayrun.getNextMonth(organizationsUuid, pagination, payslipEmployeeUuid, yearParam, null, req.auth, period);
      } else if (type?.toLowerCase().includes("list")) {
        response = await ServiceEmployeePortal.list(organizationsUuid, targetEmployeeUuid, pagination, type, period)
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
      const { organizationsUuid, uuid: employeeUuidFromAuth } = req.auth
      const { type } = req.params
      const { employeeUuid: employeeUuidFromQuery } = req.query;
      
      // Check if from admin (has employeeUuid in query) or employee portal (from req.auth)
      const targetEmployeeUuid = employeeUuidFromQuery || employeeUuidFromAuth;
      
      let response;
      if(type === "reimbursement"){
        response = await ServiceEmployeePortal.create(req.body, organizationsUuid, targetEmployeeUuid, req)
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