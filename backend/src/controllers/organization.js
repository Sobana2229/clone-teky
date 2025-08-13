const { Response } = require("../../helper/response")
const ServiceOrganization = require("../service/organization")

class ControllerOrganization {
  static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      let response;
      response = await ServiceOrganization.getOrganizationalStructure(organizationsUuid);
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
        response = await ServiceOrganization.createOrganizationalStructure(req.body, type, organizationsUuid)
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

  static async createWorkLocation(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      let response;
      response = await ServiceOrganization.createWorkLocationName(req.body, organizationsUuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getWorkLocation(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      let response;
      response = await ServiceOrganization.getWorkLocation(organizationsUuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }  
}

module.exports = ControllerOrganization