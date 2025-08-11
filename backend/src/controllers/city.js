const { Request } = require('../../helper/request')
const { Response } = require('../../helper/response');
const ServiceCity = require('../service/city');

class ControllerCity {
  static async get(req, res, next) {
    try {
      const { stateId } = req.params
      const response = await ServiceCity.get(stateId)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerCity