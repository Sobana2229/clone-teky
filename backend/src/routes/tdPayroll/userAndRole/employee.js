const route = require('express').Router()
const ControllerEmployee = require('../../../controllers/employee');

route.get('/', ControllerEmployee.list);
route.post('/create', ControllerEmployee.create);
route.post('/register-validation/:accessToken', ControllerEmployee.findOneValidation);

module.exports = route