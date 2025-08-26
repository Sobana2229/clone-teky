const route = require('express').Router()
const ControllerSalaryComponent = require('../../../controllers/salaryComponent');

route.get('/:type', ControllerSalaryComponent.list);
route.post('/:type', ControllerSalaryComponent.create);
route.get('/:type/:uuid', ControllerSalaryComponent.get);
route.put('/:type/:uuid', ControllerSalaryComponent.update);
route.delete('/:type/:uuid', ControllerSalaryComponent.delete);

module.exports = route