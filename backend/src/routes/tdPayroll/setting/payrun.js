const route = require("express").Router();
const ControllerPayrun = require("../../../controllers/payrun");

route.get('/', ControllerPayrun.getData);
route.post('/', ControllerPayrun.create);
route.get('/:uuid', ControllerPayrun.getData);
route.post('/detail-employee/:uuid', ControllerPayrun.create);

module.exports = route;