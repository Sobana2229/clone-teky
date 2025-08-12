const { Response } = require("../../helper/response");

class MiddlewareError {
  static async error(err, _, res, __) {
    let code;
    let message;
    let data;

    console.log("Error:", err)

    switch(err.name) {
      case "Custom":
        code = err.code
        message = err.message
        data = [err.message]
        break
      case "ValidationError":
        code = 400
        message = err.message
        data = [err.message]
        break
      case "ZohoError":
        code = err?.response?.status
        message = err?.message
        data = err?.response?.data
        break
      case "refreshTokenZohoError":
        code = err?.response?.status
        message = err?.response?.status === 400 ? err?.response?.data?.error_description : err?.message
        data = err
        break
      case "SequelizeDatabaseError":
        code = 400
        message = err.message
        data = [err.message]
        break
      case "SequelizeValidationError":
      case "SequelizeUniqueConstraintError":
        code = 400
        message = err.errors[0].message
        data = err.errors.map(error => error.message)
        break
      case "ZodError":
        code = 400
        message = err.issues[0].message
        data = err.issues.map(issue => issue.message)
      break
    }

    new Response(data)
      .customCode(code)
      .customMessage(message)
      .build(res)
  }
}

module.exports = MiddlewareError
