const route = require("express").Router();
const ControllerLeave = require("../../controllers/leave");

route.post('/:type', ControllerLeave.create);
route.get('/:type', ControllerLeave.get);
route.put('/:uuid', ControllerLeave.update);
route.get('/get-one/:uuid', ControllerLeave.getOne);
route.get('/get-limit/:uuid', ControllerLeave.getLimit);
route.get('/list/:type', ControllerLeave.get);
route.post('/:type/:uuid', ControllerLeave.create);
route.get('/list/:type/:uuid', ControllerLeave.get);
module.exports = route;