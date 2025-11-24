const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const MiddlewareAuth = require("../middlewares/auth");
const ServiceLeaveAndAttendance = require("../service/leaveAndAttendance");

class ControllerLeaveAndAttendance {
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
      const { type } = req.params;
      const response = await ServiceLeaveAndAttendance.list(pagination, organizationsUuid, type, req.auth);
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
      let response = await ServiceLeaveAndAttendance.findOne(uuid, organizationsUuid, type, req.auth);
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
      const { type } = req.params;   
      let response;
      if(type === "holiday"){
        response = await ServiceLeaveAndAttendance.createHoliday(req?.body, organizationsUuid, type);
      } else if(type === "shift"){
        response = await ServiceLeaveAndAttendance.createShift(req?.body, organizationsUuid, type);
      } else if(type === "attendance"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Attendance Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to create`)
            .build();
        response = await ServiceLeaveAndAttendance.createAttendance(req?.body, organizationsUuid, type);
      } else if(type === "leave-types"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Leave Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to create`)
            .build();
        response = await ServiceLeaveAndAttendance.createLeaveTypes(req?.body, organizationsUuid, type);
      } else if(type === "attendance-policy"){
        response = await ServiceLeaveAndAttendance.createAttendancePolicy(req?.body, organizationsUuid, type);
      } else if(type === "attendance-break"){
        response = await ServiceLeaveAndAttendance.createAttendanceBreak(req?.body, organizationsUuid, type);
      } else if(type === "leave-type-holiday"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Holidays',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to create`)
            .build();
        response = await ServiceLeaveAndAttendance.createLeaveTypeHoliday(req?.body, organizationsUuid, type);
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
      const { type, uuid } = req.params;
      let response;
      if(type === "holiday"){
        response = await ServiceLeaveAndAttendance.updateHoliday(req?.body, organizationsUuid, type, uuid);
      } else if(type === "shift"){
        response = await ServiceLeaveAndAttendance.updateShift(req?.body, organizationsUuid, type, uuid);
      } else if(type === "attendance"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Attendance Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        response = await ServiceLeaveAndAttendance.updateAttendance(req?.body, organizationsUuid, type, uuid);
      } else if(type === "leave-types"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Leave Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        response = await ServiceLeaveAndAttendance.updateLeaveTypes(req?.body, organizationsUuid, type, uuid);
      } else if(type === "attendance-break"){
        response = await ServiceLeaveAndAttendance.updateAttendanceBreak(req?.body, organizationsUuid, type, uuid);
      } else if(type === "leave-type-holiday"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Holidays',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to edit`)
            .build();
        response = await ServiceLeaveAndAttendance.updateLeaveTypeHoliday(req?.body, organizationsUuid, type, uuid);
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
        response = await ServiceLeaveAndAttendance.deleteHoliday(organizationsUuid, type, uuid);
      } else if(type === "shift"){
        response = await ServiceLeaveAndAttendance.deleteShift(organizationsUuid, type, uuid);
      } else if(type === "attendance"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Attendance Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to delete`)
            .build();
        response = await ServiceLeaveAndAttendance.deleteAttendance(organizationsUuid, type, uuid);
      } else if(type === "leave-types"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Leave Setting',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to delete`)
            .build();
        response = await ServiceLeaveAndAttendance.deleteLeaveTypes(organizationsUuid, type, uuid);
      } else if(type === "attendance-break"){
        response = await ServiceLeaveAndAttendance.deleteAttendanceBreak(organizationsUuid, type, uuid);
      } else if(type === "leave-type-holiday"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Holidays',
          'Full Access'
        )

        if(!hasPermission) throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to delete`)
            .build();
        response = await ServiceLeaveAndAttendance.deleteLeaveTypeHoliday(organizationsUuid, type, uuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async hendleStatus(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response = await ServiceLeaveAndAttendance.hendleStatus(organizationsUuid, type, uuid, req.auth);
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
      const response = await ServiceLeaveAndAttendance.getWorkLocation(organizationsUuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getAvailableShifts(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { entityType } = req.params;
      const { excludeUuid } = req.query; // Optional: exclude current entity UUID for update
      const response = await ServiceLeaveAndAttendance.getAvailableShifts(organizationsUuid, entityType, excludeUuid);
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
      let response = await ServiceLeaveAndAttendance.uploadFile(req, type, organizationsUuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerLeaveAndAttendance