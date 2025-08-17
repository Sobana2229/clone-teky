const route = require("express").Router();
const ControllerPaySchedule = require("../../../controllers/paySchedule");

route.post('/', ControllerPaySchedule.create);
route.get('/', ControllerPaySchedule.get);
route.put('/', ControllerPaySchedule.update);

module.exports = route;