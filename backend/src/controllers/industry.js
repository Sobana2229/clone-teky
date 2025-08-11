const { Request } = require('../../helper/request')
const { Response } = require('../../helper/response')
const ServiceIndustry = require('../service/industry');

class ControllerIndustry {
  static async list(req, res, next) {
    try {
      const {limit, page} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()

      const response = await ServiceIndustry.list(pagination)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerIndustry