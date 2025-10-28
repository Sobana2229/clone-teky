const route = require("express").Router();
const ControllerUserAndRole = require("../../../controllers/userAndRole");

route.get('/:type', ControllerUserAndRole.get);
route.post('/:type', ControllerUserAndRole.create);
route.delete('/:type', ControllerUserAndRole.delete);
route.get('/:type/:uuid', ControllerUserAndRole.getById);
route.put('/:type/:uuid', ControllerUserAndRole.update);

module.exports = route;