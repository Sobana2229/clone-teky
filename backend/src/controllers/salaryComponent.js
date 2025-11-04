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

   static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(type && uuid){
        response = await ServiceSalaryComponent.getOne(organizationsUuid, type, uuid)
      }else{
        response = await ServiceSalaryComponent.getAll(organizationsUuid)
      }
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
      const response = await ServiceSalaryComponent.modify(req.body, organizationsUuid, type, null, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createOptions(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { type } = req.params;
      const response = await ServiceSalaryComponent.createOptions(req.body, organizationsUuid, type, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getOptions(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { type } = req.params;
      const response = await ServiceSalaryComponent.getOptions(organizationsUuid, type, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async update(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      const response = await ServiceSalaryComponent.modify(req.body, organizationsUuid, type, uuid, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async updateStatus(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      const response = await ServiceSalaryComponent.updateStatus(organizationsUuid, type, uuid, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async delete(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      const response = await ServiceSalaryComponent.delete(organizationsUuid, type, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerSalaryComponent