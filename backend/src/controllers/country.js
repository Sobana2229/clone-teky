const { Request } = require('../../helper/request')
const { Response } = require('../../helper/response')
const ServiceCountry = require('../service/country')

class ControllerCountry {
  static async list(req, res, next) {
    try {
      const {limit, page} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()

      const response = await ServiceCountry.list(pagination)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async get(req, res, next) {
    try {
      const { id } = req.params
      const response = await ServiceCountry.get(id)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerCountry