const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceSenderEmailPreference = require("../service/senderEmailPreference");

class ControllerSenderEmailPreference {
  static async list(req, res, next) {
    try {
      const {limit, page} = req.query
      const { organizationsUuid } = req.auth
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      const response = await ServiceSenderEmailPreference.list(pagination, organizationsUuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async findOne(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceSenderEmailPreference.findOne(uuid, organizationsUuid, type);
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
      const  response = await ServiceSenderEmailPreference.create(req?.body, organizationsUuid);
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
      let response;
      if(type === "holiday"){
        response = await ServiceSenderEmailPreference.updateHoliday(req?.body, organizationsUuid, type, uuid);
      } else if(type === "shift"){
        response = await ServiceSenderEmailPreference.updateShift(req?.body, organizationsUuid, type, uuid);
      } else if(type === "attendance"){
        response = await ServiceSenderEmailPreference.updateAttendance(req?.body, organizationsUuid, type, uuid);
      }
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
      let response;
      if(type === "holiday"){
        response = await ServiceSenderEmailPreference.deleteHoliday(organizationsUuid, type, uuid);
      } else if(type === "shift"){
        response = await ServiceSenderEmailPreference.deleteShift(organizationsUuid, type, uuid);
      } else if(type === "attendance"){
        response = await ServiceSenderEmailPreference.deleteAttendance(organizationsUuid, type, uuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerSenderEmailPreference