const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceReport = require("../service/report");

class ControllerReport {
  static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      let response;
      if(type === "attandance"){
        response = await ServiceReport.get(req.body,organizationsUuid, type);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

}

module.exports = ControllerReport