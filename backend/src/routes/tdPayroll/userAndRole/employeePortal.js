const route = require('express').Router();
const uploadHelper = require('../../../../helper/uploadFile');
const ControllerEmployeePortal = require('../../../controllers/employeePortal');

const uploadProfile = uploadHelper("reimbursementEmployeePortal", "uploads", null, false, true);

route.get('/:type', ControllerEmployeePortal.get);

route.post(
    "/:type",
    uploadProfile.any(),
    ControllerEmployeePortal.create
);

route.put(
  "/:type/:uuid",
  uploadProfile.any(),
  ControllerEmployeePortal.modify
);

route.get('/:type/:uuid', ControllerEmployeePortal.get);

module.exports = route;