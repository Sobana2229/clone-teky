const route = require('express').Router()
const ControllerEmployee = require('../../../controllers/employee');

route.get('/', ControllerEmployee.getData);
route.post('/create', ControllerEmployee.create);
route.get('/:type', ControllerEmployee.get);
route.get('/lastest-employee/:uuid', ControllerEmployee.getData);
route.post('/attendance/:type', ControllerEmployee.createAttendanceEmployee);
route.put('/salary-detail/:uuid', ControllerEmployee.updateSalaryDetail);
route.get('/salary-detail/:uuid', ControllerEmployee.getSalaryDetail);
route.put('/personal-detail/:uuid', ControllerEmployee.update);
route.get('/personal-detail/:uuid', ControllerEmployee.getPersonalDetail);
route.get('/work-shift/:uuid', ControllerEmployee.getWorkShift);
route.get('/:type/:uuid', ControllerEmployee.get);
route.post('/:type/:uuid', ControllerEmployee.create);

module.exports = route