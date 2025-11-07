const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceApproval = require("../service/approval");

class ControllerApproval {
  static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      const {limit, page} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      let response = 
        await ServiceApproval.get(
          organizationsUuid, 
          pagination, 
          type, 
          req.auth,
          req.query
        )
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async modify(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceApproval.modify(req.body, organizationsUuid, type, uuid, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerApproval