const { Response } = require("../../helper/response")
const ServiceAuth = require("../service/auth")

class ControllerAuth {
  static async login(req, res, next) {
    try {
      const response = await ServiceAuth.login(req.body)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerAuth