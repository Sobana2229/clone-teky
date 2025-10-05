const route = require("express").Router();
const ControllerReport = require("../../controllers/report");

route.post('/:type', ControllerReport.getReport);
route.post('/:type/:uuid', ControllerReport.getEmployeeReport);
module.exports = route;