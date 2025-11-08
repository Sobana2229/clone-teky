const route = require("express").Router();
const ControllerReport = require("../../controllers/report");

route.post('/:type', ControllerReport.getReport);
route.delete('/:type/:uuid', ControllerReport.deleteReport);
route.post('/:type/:uuid', ControllerReport.getEmployeeReport);
module.exports = route;