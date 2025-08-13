const route = require("express").Router();
const ControllerOrganization = require("../../../controllers/organization");

route.post('/', ControllerOrganization.create);
route.get('/structure', ControllerOrganization.get);
route.post('/work-location', ControllerOrganization.createWorkLocation);
route.get('/work-location', ControllerOrganization.getWorkLocation);
route.post('/:type', ControllerOrganization.create);

module.exports = route;