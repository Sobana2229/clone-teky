const route = require("express").Router();
const ControllerAttendanceSummary = require("../../controllers/attendanceSummary");

route.post('/', ControllerAttendanceSummary.getAttendanceSummary);
route.post('/:uuid', ControllerAttendanceSummary.getEmployeeAttendanceSummaryDetail);

module.exports = route;
