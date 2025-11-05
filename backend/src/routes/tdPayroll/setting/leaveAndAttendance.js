const route = require("express").Router();
const ControllerLeaveAndAttendance = require("../../../controllers/leaveAndAttendance");
const MiddlewareAuth = require("../../../middlewares/auth");

route.get('/work-location', ControllerLeaveAndAttendance.getWorkLocation);
route.post('/:type', MiddlewareAuth.casl("Attendance Setting", "Full Access"), ControllerLeaveAndAttendance.create);
route.get('/:type', MiddlewareAuth.casl("Attendance Setting", "Full Access"), ControllerLeaveAndAttendance.list);
route.post('/upload-file/:type', MiddlewareAuth.casl("Attendance Setting", "Full Access"), ControllerLeaveAndAttendance.uploadFile);
route.get('/:type/:uuid', MiddlewareAuth.casl("Attendance Setting", "Full Access"), ControllerLeaveAndAttendance.findOne);
route.put('/:type/:uuid', MiddlewareAuth.casl("Attendance Setting", "Full Access"), ControllerLeaveAndAttendance.update);
route.delete('/:type/:uuid', MiddlewareAuth.casl("Attendance Setting", "Full Access"), ControllerLeaveAndAttendance.delete);
route.patch('/:type/:uuid', MiddlewareAuth.casl("Attendance Setting", "Full Access"), ControllerLeaveAndAttendance.hendleStatus);

module.exports = route;