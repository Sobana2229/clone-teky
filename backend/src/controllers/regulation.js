const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceRegulation = require("../service/regulation");

class ControllerRegulation {
  static async create(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceRegulation.create(req.body, organizationsUuid, type, uuid, userLogin);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async update(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      const response = await ServiceRegulation.update(req.body, organizationsUuid, uuid, null, null, req.auth);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async get(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      const {limit, page, period, employeeUuid, status} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      const targetEmployeeUuid = uuid || userLogin || employeeUuid;
      const filters = {
        period: period || null,
        employeeUuid: employeeUuid || null,
        status: status || null
      };
      const response = await ServiceRegulation.get(organizationsUuid, pagination, type, targetEmployeeUuid, filters);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getOne(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      const response = await ServiceRegulation.getOne(req.body, organizationsUuid, uuid, userLogin);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerRegulation;