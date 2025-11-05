const route = require("express").Router();
const ControllerRegulation = require("../../controllers/regulation");
const MiddlewareAuth = require("../../middlewares/auth");

route.post('/:type', MiddlewareAuth.casl("Attendance", "Create"), ControllerRegulation.create);
route.get('/:type', MiddlewareAuth.casl("Attendance", "View"), ControllerRegulation.get);
route.get('/get-one/:uuid', MiddlewareAuth.casl("Attendance", "View"), ControllerRegulation.getOne);
route.get('/:type/:uuid', MiddlewareAuth.casl("Attendance", "View"), ControllerRegulation.get);
route.post('/:type/:uuid', MiddlewareAuth.casl("Attendance", "Create"), ControllerRegulation.create);
route.put('/:type/:uuid', ControllerRegulation.update);

module.exports = route;