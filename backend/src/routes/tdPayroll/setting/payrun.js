const route = require("express").Router();
const ControllerPayrun = require("../../../controllers/payrun");

route.get('/', ControllerPayrun.getData);
route.post('/', ControllerPayrun.create);
route.put('/', ControllerPayrun.update);
route.get('/:type', ControllerPayrun.getData);
route.post('/:uuid', ControllerPayrun.create);
route.get('/detail-employee/:uuid', ControllerPayrun.getDataEmployee);
route.post('/detail-employee/:uuid', ControllerPayrun.createDataEmployee);
route.delete('/detail-employee/:uuid', ControllerPayrun.delete);
route.post('/:type/:uuid', ControllerPayrun.changeStatusEmployee);
route.delete('/:type/:uuid', ControllerPayrun.changeStatusEmployee);

module.exports = route;