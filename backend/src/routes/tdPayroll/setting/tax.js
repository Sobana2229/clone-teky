const route = require("express").Router();
const ControllerTax = require("../../../controllers/tax");

route.get('/:type', ControllerTax.get);
route.post('/:type', ControllerTax.create);
route.put('/:type', ControllerTax.update);

module.exports = route;