const { Request } = require("../../helper/request");
const { Response, Throw } = require("../../helper/response");
const MiddlewareAuth = require("../middlewares/auth");
const ServicePayrun = require("../service/payrun");

class ControllerPayrun {
  static async getData(req, res, next) {
    try {
      const {limit, page, period, all} = req.query;
      const pagination = new Request(req.query)
        .generateLimitPageOffset({
          limit,
          page
        })
        .build()
      const { organizationsUuid } = req.auth
      const { type } = req.params; 
      let response;
      if(type === "history"){
        response = await ServicePayrun.getPayrunList(organizationsUuid, pagination, false, null, null, all);
      } else if(period && type === "prior-payrun"){      
        response = await ServicePayrun.getPayrunList(organizationsUuid, pagination, false, type, period);
      } else if(type === "prior-payrun"){      
        response = await ServicePayrun.getPayrunList(organizationsUuid, pagination, false, type);
      } else if(type === "prior-payrun-period"){      
        response = await ServicePayrun.getPayrunList(organizationsUuid, pagination, false, type);
      } else if(type === "first-payroll"){
        response = await ServicePayrun.getPayrunList(organizationsUuid, pagination, true);
      } else{
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Payroll Run',
          'View'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to view`)
            .build();
        }
        response = await ServicePayrun.getNextMonth(organizationsUuid, pagination, null, null, null, req.auth);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getDataEmployee(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const { payrunMonth } = req.query; // ✅ Get payrunMonth from query parameter if provided
      let response = await ServicePayrun.getDetailEmployeePayrun(organizationsUuid, uuid, payrunMonth || null);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async findInitiateExit(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response = await ServicePayrun.findInitiateExit(organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async get(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const { payrunMonth } = req.query; // ✅ Get payrunMonth from query parameter if provided
      let response = await ServicePayrun.getDetailEmployeePayrun(organizationsUuid, uuid, payrunMonth || null);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createDataEmployee(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response = await ServicePayrun.createDetailEmployeePayrun(req.body, organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createInitiateExit(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response = await ServicePayrun.createInitiateExit(req.body, organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createPoiExit(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response = await ServicePayrun.createPoiExit(req.body, organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getPoiExit(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      let response
      if(uuid){
        response = await ServicePayrun.findPoiExit(organizationsUuid, uuid);
      }else{
        response = await ServicePayrun.getPoiExit(organizationsUuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async downloadPayrun(req, res, next) {
    try {
      const { organizationsUuid, uuid } = req.auth
      let response = await ServicePayrun.downloadPayrun(organizationsUuid, req.query, uuid);
      if (response.error) {
          return res.status(404).json({ error: response.error });
      }

      if (response.excel && response.excel.buffer) {
          res.setHeader('Content-Type', response.excel.mimeType);
          res.setHeader('Content-Disposition', `attachment; filename="${response.excel.filename}"`);
          res.setHeader('Content-Length', response.excel.buffer.length);
          return res.send(response.excel.buffer);
      } else {
          return res.status(500).json({ error: 'Failed to generate Excel file' });
      }
    } catch (error) {
      next(error)
    }
  }

  static async getDownloadPayrunHistory(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const response = await ServicePayrun.getDownloadPayrunHistory(organizationsUuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async changeStatusEmployee(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid, type } = req.params;
      const response = await ServicePayrun.changeStatusEmployee(req.body, organizationsUuid, uuid, type);     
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
      const { uuid } = req.params;
      let response;
      if(uuid){
        response = await ServicePayrun.modifyPayrun(req.body, organizationsUuid, uuid, req.auth);
      }else{
        const hasPermission = await MiddlewareAuth.checkPermission(
          req.auth.roleUuid,
          'Payroll Run',
          'Create'
        );
        
        if (!hasPermission) {
          throw new Throw()
            .customCode(401)
            .customMessage(`Unauthorized to Create`)
            .build();
        }
        response = await ServicePayrun.createPayrun(req.body, organizationsUuid);
      }
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async getPayrunHistoryDetail(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServicePayrun.getPayrunHistoryDetail(organizationsUuid, uuid, req.auth);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async deletePayrun(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      // const hasPermission = await MiddlewareAuth.checkPermission(
      //   req.auth.roleUuid,
      //   'Payroll Run',
      //   'Create'
      // );
      
      // if (!hasPermission) {
      //   throw new Throw()
      //     .customCode(401)
      //     .customMessage(`Unauthorized to Create`)
      //     .build();
      // }
      const response = await ServicePayrun.deletePayrun(organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createPriorPayrunDetail(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { selectedPeriod } = req.params;
      const response = await ServicePayrun.modifyPriorPayrunDetail(req.body, organizationsUuid, selectedPeriod);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }

  static async createPriorPayrun(req, res, next) {
    try {
      const { organizationsUuid } = req.auth
      const { uuid } = req.params;
      const response = await ServicePayrun.modifyPriorPayrun(organizationsUuid, uuid);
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
      let response = await ServicePayrun.modifyPayrun(req.body, organizationsUuid);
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
      let response = await ServicePayrun.deleteCacheDetailEmployee(organizationsUuid, uuid);
      new Response(response)
        .customCode(200)
        .build(res)
    } catch (error) {
      next(error)
    }
  }
}

module.exports = ControllerPayrun