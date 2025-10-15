const route = require("express").Router();
const ControllerDocument = require("../../controllers/document");

route.post('/:type', ControllerDocument.modify);
route.get('/:type', ControllerDocument.get);
route.put('/:type/:uuid', ControllerDocument.modify);
route.delete('/:type/:uuid', ControllerDocument.delete);

module.exports = route;