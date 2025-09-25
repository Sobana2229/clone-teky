const route = require("express").Router();
const ControllerReport = require("../../controllers/report");

route.post('/:type', ControllerReport.get);

module.exports = route;