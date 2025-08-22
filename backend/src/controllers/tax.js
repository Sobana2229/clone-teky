const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceLeaveAndAttendance = require("../service/leaveAndAttendance");
const ServiceTax = require("../service/tax");

class ControllerTax {
  static async get(req, res, next) {
    try {
      // const {limit, page} = req.query
      // const { organizationsUuid } = req.auth
      // const pagination = new Request(req.query)
      //   .generateLimitPageOffset({
      //     limit,
      //     page
      //   })
      //   .build()
      // const { type } = req.params;
      // const response = await ServiceLeaveAndAttendance.list(pagination, organizationsUuid, type);
      // new Response(response)
      //   .customCode(200)
      //   .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async create(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.params;
      let response;
      if(type === "company"){
        response = await ServiceTax.createCompany(req?.body, organizationsUuid);
      }else{
        response = await ServiceTax.createIndividual(req?.body, organizationsUuid);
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
      // const { organizationsUuid } = req.auth
      // const { type, uuid } = req.params;
      // let response;
      // if(type === "holiday"){
      //   response = await ServiceLeaveAndAttendance.updateHoliday(req?.body, organizationsUuid, type, uuid);
      // }
      // new Response(response)
      //   .customCode(200)
      //   .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerTax