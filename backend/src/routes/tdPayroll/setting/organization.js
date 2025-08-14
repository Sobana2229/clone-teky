const route = require("express").Router();
const ControllerOrganization = require("../../../controllers/organization");

route.post('/', ControllerOrganization.create);
route.get('/:type', ControllerOrganization.get);
route.post('/:type', ControllerOrganization.create);
route.get('/setting/:type', ControllerOrganization.getSetting);

module.exports = route;