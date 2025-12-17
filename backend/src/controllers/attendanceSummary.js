const { Response } = require("../../helper/response");
const ServiceAttendanceSummary = require("../service/attendanceSummary");

class ControllerAttendanceSummary {
  static async getAttendanceSummary(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const response = await ServiceAttendanceSummary.getAttendanceSummary(
        req.body,
        organizationsUuid
      );
      new Response(response)
        .customCode(200)
        .build(res);
    } catch (error) {
      next(error);
    }
  }

  static async getEmployeeAttendanceSummaryDetail(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { uuid } = req.params;
      const response = await ServiceAttendanceSummary.getEmployeeAttendanceSummaryDetail(
        req.body,
        organizationsUuid,
        uuid
      );
      new Response(response)
        .customCode(200)
        .build(res);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ControllerAttendanceSummary;
