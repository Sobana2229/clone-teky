const { Request } = require("../../helper/request");
const { Response, Throw } = require("../../helper/response");
const MiddlewareAuth = require("../middlewares/auth");
const Serviceloan = require("../service/loan")

class ControllerLoan {
  static async getLoan(req, res, next) {
    try {
      const { organizationsUuid, uuid: userLogin } = req.auth
      const { type, uuid } = req.params;
      const {limit, page, employeeUuid, isSalaryAdvance, loanNameUuid, loanType} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      let response;
      if(uuid){
        response = await Serviceloan.getOne(organizationsUuid, uuid)
      }else if(type == "loan"){
        response = await Serviceloan.get(organizationsUuid, pagination, employeeUuid, isSalaryAdvance, loanNameUuid)
      }else if(type == "card-loan"){
        response = await Serviceloan.getCardLoan(organizationsUuid)
      }else if(type == "employee-portal-loan"){
        response = await Serviceloan.getLoanEmployee(organizationsUuid, userLogin)
      }else{
        response = await Serviceloan.getLoanName(organizationsUuid, type, loanType)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getDetailLoan(req, res, next) {
    try {
      const { organizationsUuid, uuid: userLogin } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(uuid){
        if(type == "loan-payment"){
          response = await Serviceloan.getDetailLoan(organizationsUuid, uuid)
        }else if(type == "employee-portal-loan"){
          response = await Serviceloan.getLoanEmployee(organizationsUuid, uuid)
        }else if(type == "employee-portal"){
          const hasPermission = await MiddlewareAuth.checkPermission(
            req.auth.roleUuid,
            'Loan Summary',
            'View'
          )

          if(!hasPermission) throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to update`)
              .build();
          response = await Serviceloan.getLoanEmployee(organizationsUuid, uuid)
        }
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getLoanPause(req, res, next) {
    try {
      const { organizationsUuid, uuid: userLogin } = req.auth
      const { uuid } = req.params;
      let response = await Serviceloan.getLoanPause(organizationsUuid, userLogin, uuid)
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createLoan(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(uuid){
        response = await Serviceloan.createPauseLoan(req.body, organizationsUuid, uuid)
      }else if(type == "name"){
        response = await Serviceloan.createLoanName(req.body, organizationsUuid)
      }else if(type == "loan-payment"){
        response = await Serviceloan.createPayment(req.body, organizationsUuid)
      }else{
        response = await Serviceloan.modifyLoan(req.body, organizationsUuid)
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async updateLoan(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(uuid){
        if(type == "loans"){
          response = await Serviceloan.modifyLoan(req.body, organizationsUuid, uuid)
        }
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async deleteLoan(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { type, uuid } = req.params;
      let response;
      if(uuid){
        if(type == "loans-detail"){
          response = await Serviceloan.deleteLoan(organizationsUuid, uuid)
        }
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerLoan