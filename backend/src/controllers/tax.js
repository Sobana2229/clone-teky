const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceTax = require("../service/tax");

class ControllerTax {
  static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      const response = await ServiceTax.get(organizationsUuid, type);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async modify(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(type === "company"){
        response = await ServiceTax.taxCompany(req?.body, organizationsUuid, uuid);
      }else{
        response = await ServiceTax.taxIndividual(req?.body, organizationsUuid, uuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerTax