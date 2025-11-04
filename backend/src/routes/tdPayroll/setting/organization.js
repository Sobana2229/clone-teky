const route = require("express").Router();
const uploadHelper = require("../../../../helper/uploadFile");
const ControllerOrganization = require("../../../controllers/organization");
const MiddlewareAuth = require("../../../middlewares/auth");
const uploadProfile = uploadHelper("", "uploads", "profiles");

route.post('/', ControllerOrganization.create);
route.get('/', MiddlewareAuth.casl("Organization Profile", "Full Access"), ControllerOrganization.get);
route.put(
  "/",
  uploadProfile.single("logo"),
  ControllerOrganization.update
);
route.get('/:type', ControllerOrganization.get);
route.post('/:type', ControllerOrganization.create);
route.put('/:type', ControllerOrganization.updateOrganizationDetail);
route.get('/setting/:type', ControllerOrganization.getSetting);
route.post('/upload-file/:type', ControllerOrganization.uploadFile);
route.get('/:type/:uuid', ControllerOrganization.getSetting);
route.put('/:type/:uuid', ControllerOrganization.updateSetting);
route.delete('/:type/:uuid', ControllerOrganization.deleteSetting);

module.exports = route;