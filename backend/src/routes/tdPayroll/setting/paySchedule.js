const route = require("express").Router();
const ControllerPaySchedule = require("../../../controllers/paySchedule");
const MiddlewareAuth = require("../../../middlewares/auth");

route.post('/', MiddlewareAuth.casl("Pay Schedule", "Full Access"),ControllerPaySchedule.create);
route.delete('/', MiddlewareAuth.casl("Pay Schedule", "Full Access"),ControllerPaySchedule.delete);
route.get('/', MiddlewareAuth.casl("Pay Schedule", "Full Access"), ControllerPaySchedule.get);
route.put('/', MiddlewareAuth.casl("Pay Schedule", "Full Access"), ControllerPaySchedule.update);

module.exports = route;