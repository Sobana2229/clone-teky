const route = require("express").Router();
const ControllerOrganization = require("../../../controllers/organization");

route.post('/', ControllerOrganization.create);
route.get('/:type', ControllerOrganization.get);
route.post('/:type', ControllerOrganization.create);
route.get('/setting/:type', ControllerOrganization.getSetting);
route.post('/upload-file/:type', ControllerOrganization.uploadFile);
route.get('/:type/:uuid', ControllerOrganization.getSetting);
route.put('/:type/:uuid', ControllerOrganization.updateSetting);
route.delete('/:type/:uuid', ControllerOrganization.deleteSetting);

module.exports = route;