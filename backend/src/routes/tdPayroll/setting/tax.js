const route = require("express").Router();
const ControllerTax = require("../../../controllers/tax");

route.get('/:type', ControllerTax.get);
route.post('/:type', ControllerTax.modify);
route.put('/:type/:uuid', ControllerTax.modify);


module.exports = route;