const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceReport = require("../service/report");

class ControllerReport {
  static async getReport(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      let response;
      if(type === "attandance"){
        response = await ServiceReport.getReport(req.body,organizationsUuid, type);
      } else if(type === "payroll-lop-report"){
        response = await ServiceReport.getPayrollLopReport(req.body,organizationsUuid);
      } else if(type === "pay-summary"){
        response = await ServiceReport.getPaySummaryReport(req.body,organizationsUuid);
      } else if(type === "salary-statement"){
        response = await ServiceReport.getSalaryStatementReport(req.body,organizationsUuid);
      } else if(type === "dashboard"){
        response = await ServiceReport.getDashboardData(req.body,organizationsUuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
  static async getEmployeeReport(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(type === "attandance-employe"){
        response = await ServiceReport.getEmployeeAttendanceCalendar(req.body,organizationsUuid, uuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async deleteReport(req, res, next) {
    try {
      const { organizationsUuid, uuid: loginUser} = req.auth
      const { type, uuid: attendanceUuid } = req.params;
      const response = await ServiceReport.deleteReport(req.body,organizationsUuid, loginUser, type, attendanceUuid, req.auth);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerReport