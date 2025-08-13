const { Request } = require("../../helper/request")
const { Response } = require("../../helper/response")
const ServiceEmployee = require("../service/employee")

class ControllerEmployee {
  static async list(req, res, next) {
    try {
      const {limit, page, status} = req.query
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()

      const response = await ServiceEmployee.list(pagination, { status })
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async create(req, res, next) {
    try {
      const { uuid, organizationsUuid } = req.auth
      const response = await ServiceEmployee.create(req.body, organizationsUuid, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async findOneValidation(req, res, next) {
    try {
      const { accessToken } = req.qeury
      const response = await ServiceEmployee.create(req.body, organizationsUuid, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerEmployee