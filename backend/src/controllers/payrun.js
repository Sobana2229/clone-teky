const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServicePayrun = require("../service/payrun");

class ControllerPayrun {
  static async getData(req, res, next) {
    try {
      const {limit, page} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      let response;
      if(type === "history"){
        response = await ServicePayrun.getPayrunList(organizationsUuid, pagination);
      } else{
        response = await ServicePayrun.getCurrentMonth(organizationsUuid, pagination);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getDataEmployee(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response = await ServicePayrun.getDetailEmployeePayrun(organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async findInitiateExit(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response = await ServicePayrun.findInitiateExit(organizationsUuid, uuid);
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
      const { uuid } = req.params;
      let response = await ServicePayrun.getDetailEmployeePayrun(organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createDataEmployee(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response = await ServicePayrun.createDetailEmployeePayrun(req.body, organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createInitiateExit(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response = await ServicePayrun.createInitiateExit(req.body, organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createPoiExit(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response = await ServicePayrun.createPoiExit(req.body, organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getPoiExit(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response
      if(uuid){
        response = await ServicePayrun.findPoiExit(organizationsUuid, uuid);
      }else{
        response = await ServicePayrun.getPoiExit(organizationsUuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async changeStatusEmployee(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid, type } = req.params;
      const response = await ServicePayrun.changeStatusEmployee(req.body, organizationsUuid, uuid, type);     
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
      const { uuid } = req.params;
      let response;
      if(uuid){
        response = await ServicePayrun.modifyPayrun(req.body, organizationsUuid, uuid);
      }else{
        response = await ServicePayrun.createPayrun(req.body, organizationsUuid);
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
      let response = await ServicePayrun.modifyPayrun(req.body, organizationsUuid);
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
      const { uuid } = req.params;
      let response = await ServicePayrun.deleteCacheDetailEmployee(organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerPayrun