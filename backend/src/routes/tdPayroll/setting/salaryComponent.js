const route = require('express').Router()
const ControllerSalaryComponent = require('../../../controllers/salaryComponent');

route.get('/', ControllerSalaryComponent.get);
route.get('/:type', ControllerSalaryComponent.list);
route.post('/:type', ControllerSalaryComponent.create);
route.post('/option/:type', ControllerSalaryComponent.createOptions);
route.get('/option/:type', ControllerSalaryComponent.getOptions);
route.get('/:type/:uuid', ControllerSalaryComponent.get);
route.put('/:type/:uuid', ControllerSalaryComponent.update);
route.patch('/:type/:uuid', ControllerSalaryComponent.updateStatus);
route.delete('/:type/:uuid', ControllerSalaryComponent.delete);

module.exports = route