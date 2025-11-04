const route = require("express").Router();
const ControllerTax = require("../../../controllers/tax");
const MiddlewareAuth = require("../../../middlewares/auth");

route.get('/:type', MiddlewareAuth.casl("Taxes", "Full Access"), ControllerTax.get);
route.post('/:type', MiddlewareAuth.casl("Taxes", "Full Access"), ControllerTax.modify);
route.put('/:type/:uuid', MiddlewareAuth.casl("Taxes", "Full Access"), ControllerTax.modify);


module.exports = route;