const route = require("express").Router();
const ControllerLeaveAndAttendance = require("../../../controllers/leaveAndAttendance");

route.get('/work-location', ControllerLeaveAndAttendance.getWorkLocation);
route.get('/available-shifts/:entityType', ControllerLeaveAndAttendance.getAvailableShifts);
route.post('/:type', ControllerLeaveAndAttendance.create);
route.get('/:type', ControllerLeaveAndAttendance.list);
route.post('/upload-file/:type', ControllerLeaveAndAttendance.uploadFile);
route.get('/:type/:uuid', ControllerLeaveAndAttendance.findOne);
route.put('/:type/:uuid', ControllerLeaveAndAttendance.update);
route.delete('/:type/:uuid', ControllerLeaveAndAttendance.delete);
route.patch('/:type/:uuid', ControllerLeaveAndAttendance.hendleStatus);

module.exports = route;