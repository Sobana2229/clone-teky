const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceUserAndRole = require("../service/userAndRole");

class ControllerUserAndRole {
  static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      const {limit, page} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      const response = await ServiceUserAndRole.get(organizationsUuid, type, pagination, req.query, req.auth);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async validationInvitation(req, res, next) {
    try {
      const response = await ServiceUserAndRole.validationInvitation(req.auth);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async create(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      const response = await ServiceUserAndRole.create(req.body, organizationsUuid, type, req.auth);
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
      const response = await ServiceUserAndRole.update(req.body, organizationsUuid, type, uuid, req.auth);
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
      const { type } = req.params;
      const { uuid } = req.query;
      const response = await ServiceUserAndRole.delete(organizationsUuid, type, uuid, req.auth);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getById(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      const response = await ServiceUserAndRole.getById(organizationsUuid, type, uuid, req.auth);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerUserAndRole