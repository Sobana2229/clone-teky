const route = require("express").Router();
const ControllerSenderEmailPreference = require("../../../controllers/senderEmailPreference");

route.post('/', ControllerSenderEmailPreference.create);
route.get('/', ControllerSenderEmailPreference.list);

module.exports = route;