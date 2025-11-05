const { Request } = require("../../helper/request");
const { Response } = require("../../helper/response");
const ServiceStatutoryComponent = require("../service/statutoryComponent");

class ControllerStatutoryComponent {
  static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(uuid){
        response = await ServiceStatutoryComponent.get(organizationsUuid, type, uuid, req.auth);
      }else{
        response = await ServiceStatutoryComponent.get(organizationsUuid, type, null, req.auth);
      }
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
      if(type === "spk"){
        response = await ServiceStatutoryComponent.modifySpk(req?.body, organizationsUuid, uuid, req.auth);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerStatutoryComponent