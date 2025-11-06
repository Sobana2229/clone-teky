const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const MiddlewareAuth = require("../middlewares/auth");
const ServiceLeave = require("../service/leave");

class ControllerLeave {
  static async create(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceLeave.create(req.body, organizationsUuid, type, uuid, userLogin, req.auth);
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
      const response = await ServiceLeave.update(req.body, organizationsUuid, uuid, null, null, req.auth);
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
      const { type, uuid } = req.params;
      const {limit, page} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      let response;
      if(type !== "all" && type !== "list" && type !== "employee"){
        response = await ServiceLeave.get(organizationsUuid, type, userLogin);
      }else{
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Leave',
          'View'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        response = await ServiceLeave.getList(organizationsUuid, pagination, uuid ? uuid : userLogin, type);
      } 
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getOne(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { type, uuid } = req.params;
      const response = await ServiceLeave.getOne(req.body, organizationsUuid, uuid, userLogin, 'get-one');
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getLimit(req, res, next) {
    try {
      const { organizationsUuid, uuid:userLogin } = req.auth
      const { tempUuid } = req.query;
      const { type, uuid } = req.params;
      const response = await ServiceLeave.getOne(req.body, organizationsUuid, uuid, userLogin, 'get-limit', tempUuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerLeave;