const route = require('express').Router()
const ControllerSalaryComponent = require('../../../controllers/salaryComponent');

route.get('/:type', ControllerSalaryComponent.list);
route.post('/:type', ControllerSalaryComponent.create);

module.exports = route