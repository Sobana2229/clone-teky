const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response")
const ServiceOrganization = require("../service/organization")
const path = require("path");

class ControllerOrganization {
  static async get(req, res, next) {
    try {
      const { organizationsUuid, uuid } = req.auth
      const { type } = req.params;
      let response;
      if(type){
        response = await ServiceOrganization.get(organizationsUuid, {type}, req.query, req.auth);
      }else{
        response = await ServiceOrganization.getDetail(organizationsUuid, uuid);  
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
      const { organizationsUuid } = req.auth
      let logoPath = null;
      if (req.file) {
        logoPath = `/uploads/${organizationsUuid}/profiles${path.extname(req.file.originalname)}`;
      }
      
      const updateData = {
        ...req.body,
        ...(logoPath && { logoPath })
      };
      
      let response = await ServiceOrganization.updateOrganization(
        updateData, 
        organizationsUuid
      );
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async updateOrganizationDetail(req, res, next) {
    try {
      const { organizationsUuid, uuid } = req.auth
      const { type } = req.params;
      let response;
      if(type == "filling-address"){
        response = await ServiceOrganization.updateFillingLocation(req.body, organizationsUuid, type, req.auth);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getSetting(req, res, next) {
    try {
      const {limit, page} = req.query
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()

      const response = await ServiceOrganization.getSetting(organizationsUuid, {type, pagination}, uuid, req.auth);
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
        response = await ServiceOrganization.createOrganizationSetting(req.body, type, organizationsUuid, req.auth)
      }else{
        response = await ServiceOrganization.createOrganization(req.body, uuid, req.auth)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async updateSetting(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceOrganization.updateOrganizationSetting(req.body, type, organizationsUuid, uuid, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async deleteSetting(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceOrganization.deleteOrganizationSetting(req.body, type, organizationsUuid, uuid, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async uploadFile(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      let response = await ServiceOrganization.uploadFile(req, type, organizationsUuid, req.auth)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerOrganization