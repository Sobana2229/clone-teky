const { Response } = require("../../helper/response")
const ServiceOrganization = require("../service/organization")

class ControllerOrganization {
  static async create(req, res, next) {
    try {
      const { uuid } = req.auth
      const response = await ServiceOrganization.create(req.body, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerOrganization