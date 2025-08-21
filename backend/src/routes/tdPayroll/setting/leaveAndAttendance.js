const route = require("express").Router();
const ControllerLeaveAndAttendance = require("../../../controllers/leaveAndAttendance");

route.get('/work-location', ControllerLeaveAndAttendance.getWorkLocation);
route.post('/:type', ControllerLeaveAndAttendance.create);
route.get('/:type', ControllerLeaveAndAttendance.list);
route.get('/:type/:uuid', ControllerLeaveAndAttendance.findOne);
route.put('/:type/:uuid', ControllerLeaveAndAttendance.update);
route.delete('/:type/:uuid', ControllerLeaveAndAttendance.delete);

module.exports = route;