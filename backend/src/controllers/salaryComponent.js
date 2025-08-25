const { Request } = require("../../helper/request")
const { Response } = require("../../helper/response")
const ServiceSalaryComponent = require("../service/salaryComponent");

class ControllerSalaryComponent {
  static async list(req, res, next) {
    try {
      const {limit, page, status} = req.query
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()

      const response = await ServiceSalaryComponent.list(pagination, { status }, organizationsUuid, type)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async create(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { type } = req.params;
      const response = await ServiceSalaryComponent.create(req.body, organizationsUuid, type)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async update(req, res, next) {
    try {
      // const { organizationsUuid } = req.auth
      // const { uuid } = req.params;
      // const response = await ServiceEmployee.update(req.body, organizationsUuid, uuid)
      // new Response(response)
      //   .customCode(200)
      //   .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerSalaryComponent