const { Response } = require("../../helper/response")
const ServiceOrganization = require("../service/organization")

class ControllerOrganization {
  static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      const response = await ServiceOrganization.get(organizationsUuid, type);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getSetting(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      const response = await ServiceOrganization.getSetting(organizationsUuid, type);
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
      const { type } = req.params;
      let response;
      if(type){
        response = await ServiceOrganization.createOrganizationSetting(req.body, type, organizationsUuid)
      }else{
        response = await ServiceOrganization.createOrganization(req.body, uuid)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerOrganization