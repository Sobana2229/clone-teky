const { Response } = require("../../helper/response")
const ServiceAuth = require("../service/auth")

class ControllerAuth {
  static async login(req, res, next) {
    try {
      const response = await ServiceAuth.login(req.body)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async logout(req, res, next) {
    try {
      const { uuid } = req.auth
      const response = await ServiceAuth.logout(uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async fetchMe(req, res, next) {
    try {
      const { uuid } = req.auth
      const response = await ServiceAuth.fetchMe(uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async registerOtp(req, res, next) {
    try {
      const response = await ServiceAuth.registerOtp(req.body)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async resendOtp(req, res, next) {
    try {
      const response = await ServiceAuth.resendOtp(req.body)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async submitRegister(req, res, next) {
    try {
      const response = await ServiceAuth.submitRegister(req.body)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerAuth