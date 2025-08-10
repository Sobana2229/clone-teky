const { Response } = require('../../helper/response')
const ServiceState = require('../service/state')

class ControllerState {

  static async get(req, res, next) {
    try {
      const { countryId } = req.params
      const response = await ServiceState.get(countryId)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerState