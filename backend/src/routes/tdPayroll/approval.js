const ControllerApproval = require('../../controllers/approval');
const route = require('express').Router()

route.get('/:type', ControllerApproval.get);
route.put('/:type/:uuid', ControllerApproval.modify);

module.exports = route