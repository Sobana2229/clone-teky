const { Response } = require("../../helper/response")
const ServiceOrganization = require("../service/organization");
const ServicePaySchedule = require("../service/paySchedule");

class ControllerPaySchedule{
  static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type } = req.query
      const response = await ServicePaySchedule.get(organizationsUuid, type)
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
      const response = await ServicePaySchedule.delete(organizationsUuid)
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
      const response = await ServicePaySchedule.modifyPaySchedule(req.body, organizationsUuid)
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
      const response = await ServicePaySchedule.modifyPaySchedule(req.body, organizationsUuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerPaySchedule