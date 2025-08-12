const route = require("express").Router();
const ControllerOrganization = require("../../../controllers/organization");
const MiddlewareAuth = require("../../../middlewares/auth");

route.post('/', MiddlewareAuth.authentication, ControllerOrganization.create);
route.get('/structure', MiddlewareAuth.authentication, ControllerOrganization.get);
route.post('/work-location', MiddlewareAuth.authentication, ControllerOrganization.createWorkLocation);
route.get('/work-location', MiddlewareAuth.authentication, ControllerOrganization.getWorkLocation);
route.post('/:type', MiddlewareAuth.authentication, ControllerOrganization.create);

module.exports = route;