const route = require("express").Router();
const ControllerStatutoryComponent = require("../../../controllers/statutoryComponent");

route.get('/:type', ControllerStatutoryComponent.get);
route.post('/enable/:type', ControllerStatutoryComponent.modify);
route.get('/:type/:uuid', ControllerStatutoryComponent.get);
route.put('/:type/:uuid', ControllerStatutoryComponent.modify);

module.exports = route;