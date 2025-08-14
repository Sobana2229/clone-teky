const route = require('express').Router()
const ControllerEmployee = require('../../../controllers/employee');

route.get('/', ControllerEmployee.list);
route.post('/create', ControllerEmployee.create);

module.exports = route