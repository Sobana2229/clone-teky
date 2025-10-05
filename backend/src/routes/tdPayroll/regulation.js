const route = require("express").Router();
const ControllerRegulation = require("../../controllers/regulation");

route.post('/:type', ControllerRegulation.create);
route.get('/:type', ControllerRegulation.get);
route.get('/:type/:uuid', ControllerRegulation.get);
route.post('/:type/:uuid', ControllerRegulation.create);
route.put('/:type/:uuid', ControllerRegulation.update);

module.exports = route;