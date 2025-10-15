const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceDocument = require("../service/document");

class ControllerDocument {
  static async modify(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceDocument.modify(req.body, organizationsUuid, type, uuid);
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
      const { type } = req.params;
      let response = await ServiceDocument.get(organizationsUuid, type);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async delete(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceDocument.delete(organizationsUuid, type, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerDocument;