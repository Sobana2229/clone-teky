const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceRegulation = require("../service/regulation");

class ControllerRegulation {
  static async create(req, res, next) {
    try {
      const { organizationsUuid, uuid:employeeUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(type === "employee-portal"){
        response = await ServiceRegulation.create(req.body, organizationsUuid, type, uuid, employeeUuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async update(req, res, next) {
    try {
      const { organizationsUuid, uuid:employeeUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(type === "employee-portal"){
        response = await ServiceRegulation.update(req.body, organizationsUuid, type, uuid, employeeUuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async get(req, res, next) {
    try {
      const { organizationsUuid, uuid:employeeUuid } = req.auth
      const { type, uuid } = req.params;
      const {limit, page} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      let response;
      if(type === "employee-portal"){
        response = await ServiceRegulation.get(organizationsUuid, pagination, type)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getOne(req, res, next) {
    try {
      const { organizationsUuid, uuid:employeeUuid } = req.auth
      const { type, uuid } = req.params;
      const response = await ServiceRegulation.getOne(req.body, organizationsUuid, type, uuid, employeeUuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerRegulation;