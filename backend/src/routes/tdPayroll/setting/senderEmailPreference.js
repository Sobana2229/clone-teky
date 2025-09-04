const route = require("express").Router();
const ControllerSenderEmailPreference = require("../../../controllers/senderEmailPreference");

route.post('/', ControllerSenderEmailPreference.create);
route.get('/', ControllerSenderEmailPreference.list);
route.get('/:uuid', ControllerSenderEmailPreference.findOne);
route.put('/:uuid', ControllerSenderEmailPreference.update);
route.delete('/:uuid', ControllerSenderEmailPreference.delete);

module.exports = route;