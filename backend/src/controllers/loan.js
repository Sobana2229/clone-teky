const { Request } = require("../../helper/request");
const { Response, Throw } = require("../../helper/response");
const MiddlewareAuth = require("../middlewares/auth");
const Serviceloan = require("../service/loan")

class ControllerLoan {
  static async getLoan(req, res, next) {
    try {
      const { organizationsUuid, uuid: userLogin } = req.auth
      const { type, uuid } = req.params;
      const {limit, page, employeeUuid, isSalaryAdvance, loanNameUuid, loanType, status, loanNumber} = req.query;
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
        response = await Serviceloan.get(organizationsUuid, pagination, employeeUuid, isSalaryAdvance, loanNameUuid, status, loanNumber)
      }else if(type == "card-loan"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Loan',
          'View'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        }
        response = await Serviceloan.getCardLoan(organizationsUuid, type)
      }else if(type == "card-advance-salary"){
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Advance Salary',
          'View'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        }
        response = await Serviceloan.getCardLoan(organizationsUuid, type)
      }else if(type == "employee-portal-loan"){
        response = await Serviceloan.getLoanEmployee(organizationsUuid, userLogin, false)
      }else if(type == "employee-portal-advance-salary"){
        response = await Serviceloan.getLoanEmployee(organizationsUuid, userLogin, true)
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
        }else if(type == "admin-portal"){
          const hasPermission = await MiddlewareAuth.checkPermission(
            req.auth.roleUuid,
            'Loan Summary',
            'View'
          )

          if(!hasPermission) throw new Throw()
              .customCode(401)
              .customMessage(`Unauthorized to view`)
              .build();
          const { isSalaryAdvance } = req.query;
          const isAdvance = isSalaryAdvance === 'true' || isSalaryAdvance === true;
          response = await Serviceloan.getLoanEmployee(organizationsUuid, uuid, isAdvance)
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
        response = await Serviceloan.createPayment(req.body, organizationsUuid, req.auth)
      }else{
        response = await Serviceloan.modifyLoan(req.body, organizationsUuid, null, req.auth)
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
          response = await Serviceloan.modifyLoan(req.body, organizationsUuid, uuid, req.auth)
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

  static async revertLoanPayment(req, res, next) {
    try {
      const { organizationsUuid } = req.auth;
      const { uuid } = req.params;
      const response = await Serviceloan.revertLoanPayment(organizationsUuid, uuid, req.auth);
      new Response(response)
        .customCode(200)
        .build(res);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ControllerLoan