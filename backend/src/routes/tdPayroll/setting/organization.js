const route = require("express").Router();
const ControllerOrganization = require("../../../controllers/organization");
const MiddlewareAuth = require("../../../middlewares/auth");

route.post('/', MiddlewareAuth.authentication, ControllerOrganization.create);
route.post('/:type', MiddlewareAuth.authentication, ControllerOrganization.create);
route.get('/structure', MiddlewareAuth.authentication, ControllerOrganization.get);

module.exports = route;