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
      const { uuid } = req.params;
      const response = await ServiceSenderEmailPreference.findOne(uuid, organizationsUuid);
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
      const { uuid } = req.params;
      const response = await ServiceSenderEmailPreference.update(req?.body, organizationsUuid, uuid);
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
      let response = await ServiceSenderEmailPreference.delete(organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async invitationValidation(req, res, next) {
    try {
      const { uuid } = req.auth
      const response = await ServiceSenderEmailPreference.invitationValidation(uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async resendInvitation(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServiceSenderEmailPreference.resendInvitation(organizationsUuid, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerSenderEmailPreference