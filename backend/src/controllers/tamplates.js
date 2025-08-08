require("dotenv").config();
const { Response } = require("../../helper/response");
const ServiceSettingTamplates = require("../service/tamplates");

class ControllerSettingTamplates {
  static async uploadTamplatesImgSettings(req, res, next) {
    try {
      const response = await ServiceSettingTamplates.uploadTamplatesImgSettings(req.file);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error);
    }
  }

  static async availableDetailTamplate(req, res, next) {
    try {
      const {name} = req.query;
      const response = await ServiceSettingTamplates.availableDetailTamplate(name);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error);
    }
  }

  static async createAvailableDetailTamplate(req, res, next) {
    try {
      const { name, setAvailableDetail, logo_scale } = req.body;
      const response = await ServiceSettingTamplates.createAvailableDetailTamplate(name, setAvailableDetail, logo_scale);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ControllerSettingTamplates;