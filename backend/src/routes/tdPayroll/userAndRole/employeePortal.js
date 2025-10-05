const route = require('express').Router();
const uploadHelper = require('../../../../helper/uploadFile');
const ControllerEmployee = require('../../../controllers/employee');
const ControllerEmployeePortal = require('../../../controllers/employeePortal');
const ControllerLoan = require('../../../controllers/loan');
const uploadProfile = uploadHelper("reimbursementEmployeePortal", "uploads", null, false, true);

route.post('/attendance-detail', ControllerEmployee.getAttendanceDetail);
route.get('/:type', ControllerEmployeePortal.get);
route.post(
    "/:type",
    uploadProfile.any(),
    ControllerEmployeePortal.create
);
route.get('/loan/:type', ControllerLoan.getLoan);
route.get('/personal-detail/:type', ControllerEmployee.getPersonalDetail);
route.put(
  "/:type/:uuid",
  uploadProfile.any(),
  ControllerEmployeePortal.modify
);
route.get('/:type/:uuid', ControllerEmployeePortal.get);

module.exports = route;