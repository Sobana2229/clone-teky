const { Request } = require("../../helper/request")
const { Response } = require("../../helper/response")
const ServiceEmployee = require("../service/employee")

class ControllerEmployee {
  static async list(req, res, next) {
    try {
      const {limit, page, status} = req.query
      const { organizationsUuid } = req.auth
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()

      let response;
      if(limit || page || status){
        response = await ServiceEmployee.list(pagination, { status }, organizationsUuid)
      }else{
        response = await ServiceEmployee.getOptions(organizationsUuid)
      }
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
      const response = await ServiceEmployee.create(req.body, organizationsUuid)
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
      const response = await ServiceEmployee.update(req.body, organizationsUuid, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async updateSalaryDetail(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServiceEmployee.updateSalaryDetail(req.body, organizationsUuid, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createAttendanceEmployee(req, res, next) {
    try {
      const { organizationsUuid, uuid } = req.auth
      const { type } = req.params;
      const response = await ServiceEmployee.createAttendanceEmployee(req.body, organizationsUuid, uuid, type)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getAttendanceEmployee(req, res, next) {
    try {
      const { organizationsUuid, uuid } = req.auth
      const { type } = req.params;
      const response = await ServiceEmployee.getAttendanceEmployee(req.body, organizationsUuid, uuid, type)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getSalaryDetail(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServiceEmployee.getSalaryDetail(organizationsUuid, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getPersonaldetail(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServiceEmployee.getPersonaldetail(organizationsUuid, uuid)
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
      const response = await ServiceEmployee.invitationValidation(uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerEmployee