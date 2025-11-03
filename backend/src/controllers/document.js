const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceDocument = require("../service/document");

class ControllerDocument {
  static async modify(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceDocument.modify(req.body, organizationsUuid, type, uuid, req.auth);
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
      let response = await ServiceDocument.get(organizationsUuid, type, req.auth);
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
      let response = await ServiceDocument.delete(organizationsUuid, type, uuid, req.auth);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async modifyDocument(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceDocument.modifyDocument(req.body, organizationsUuid, type, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getDocumentList(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { type, uuid } = req.params;
      let response = await ServiceDocument.getDocumentList(organizationsUuid, type, uuid, req.auth);
      new Response(response)
        .customCode(200)
        .build(res);
    } catch (error) {
      next(error);
    }
  }

  static async deleteDocument(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { type, uuid, fileName } = req.params;
      
      let response = await ServiceDocument.deleteDocument(organizationsUuid, type, uuid, fileName, req.auth);
      
      new Response(response)
        .customCode(200)
        .build(res);
    } catch (error) {
      next(error);
    }
  }

  static async getAllDocuments(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { type } = req.params;
      
      let response = await ServiceDocument.getAllDocuments(organizationsUuid, type, req.auth);
      
      new Response(response)
        .customCode(200)
        .build(res);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ControllerDocument;