const route = require('express').Router()
const ControllerEmployee = require('../../../controllers/employee');

route.get('/', ControllerEmployee.list);
route.post('/create', ControllerEmployee.create);
route.get('/invitation-validation', ControllerEmployee.invitationValidation);

module.exports = route