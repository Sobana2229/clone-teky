const { Request } = require("../../helper/request")
const { Response } = require("../../helper/response")
const ServiceEmployee = require("../service/employee")
const ServiceReport = require("../service/report")

class ControllerEmployee {
  static async getData(req, res, next) {
    try {
      const {limit, page, workLocationUuid, designationUuid, departementUuid, status, all} = req.query
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      let response;
      if(uuid){   
        response = await ServiceEmployee.getOne(uuid)
      }else{
        response = await ServiceEmployee.list(pagination, {workLocationUuid, designationUuid, departementUuid, status}, organizationsUuid, all)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async get(req, res, next) {
    try {
      const { organizationsUuid, uuid: authUuid } = req.auth
      const { type, uuid: employeeUuid } = req.params;
      let response;
      if(type === "attendance" || type === "break"){
        response = await ServiceEmployee.getAttendanceBreakEmployee(organizationsUuid, authUuid, type)
      }else if(type === "shift"){
        response = await ServiceEmployee.getShiftEmployee(organizationsUuid, employeeUuid, type)
      }else if(type === "employeeOptions"){
        response = await ServiceEmployee.getOptions(organizationsUuid)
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
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(type === "shift" || type === "shift-update"){
        response = await ServiceEmployee.modifyShiftEmployee(req.body, organizationsUuid, uuid, type)
      }else{
        response = await ServiceEmployee.create(req.body, organizationsUuid)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async update(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const { isPaymentInformation, isAddEmployee } = req.query;
      const isPaymentInfo = isPaymentInformation === 'true';
      const addEmployee = isAddEmployee === 'true';
      const response = await ServiceEmployee.update(req.body, organizationsUuid, uuid, req.auth, isPaymentInfo, addEmployee)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async updateSalaryDetail(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServiceEmployee.updateSalaryDetail(req.body, organizationsUuid, uuid, false, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async updateSalaryDetailRevise(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServiceEmployee.updateSalaryDetail(req.body, organizationsUuid, uuid, true, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createAttendanceEmployee(req, res, next) {
    try {
      const { organizationsUuid, uuid } = req.auth
      const { type } = req.params;
      const response = await ServiceEmployee.createAttendanceEmployee(req.body, organizationsUuid, uuid, type)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getTodayData(req, res, next) {
    try {
      const { organizationsUuid, uuid: userLogin } = req.auth
      const { type } = req.params;
      const response = await ServiceEmployee.getTodayData(organizationsUuid, userLogin, type)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getSalaryDetail(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServiceEmployee.getSalaryDetail(organizationsUuid, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getSalaryDetailRevise(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServiceEmployee.getSalaryDetail(organizationsUuid, uuid, false, true)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getPersonalDetail(req, res, next) {
    try {
      const { organizationsUuid, uuid: loginUser} = req.auth
      const { uuid, type } = req.params;
      let response;
      if(uuid){
        response = await ServiceEmployee.getPersonalDetail(organizationsUuid, uuid)
      }else if(type === "employee-portal"){
        response = await ServiceEmployee.getPersonalDetail(organizationsUuid, loginUser)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getPaymentInformation(req, res, next) {
    try {
      const { organizationsUuid} = req.auth
      const { uuid } = req.params;
      const response = await ServiceEmployee.getPersonalDetail(organizationsUuid, uuid, "payment-information", req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getAttendanceDetail(req, res, next) {
    try {
      const { organizationsUuid, uuid: loginUser} = req.auth
      const response = await ServiceReport.getEmployeeAttendanceCalendar(req.body,organizationsUuid, loginUser);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getWorkShift(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServiceEmployee.getWorkShift(organizationsUuid, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async invitationValidation(req, res, next) {
    try {
      const { uuid } = req.auth
      const response = await ServiceEmployee.invitationValidation(uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async reinviteEmployee(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { uuid } = req.params; // employeeUuid
      const { email } = req.body; // new email
      
      const response = await ServiceEmployee.reinviteEmployee(organizationsUuid, uuid, email);
      new Response(response)
        .customCode(200)
        .build(res);
    } catch (error) {
      next(error);
    }
  }

  static async deleteEmployee(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { uuid } = req.params;
      
      const response = await ServiceEmployee.deleteEmployee(uuid, organizationsUuid);
      new Response(response)
        .customCode(200)
        .build(res);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ControllerEmployee