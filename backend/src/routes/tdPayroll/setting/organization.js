const route = require("express").Router();
const ControllerOrganization = require("../../../controllers/organization");
const MiddlewareAuth = require("../../../middlewares/auth");

route.post('/', MiddlewareAuth.authentication, ControllerOrganization.create);

module.exports = route;