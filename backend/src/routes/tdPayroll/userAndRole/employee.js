const route = require('express').Router()
const ControllerEmployee = require('../../../controllers/employee');

route.get('/', ControllerEmployee.list);
route.post('/create', ControllerEmployee.create);
route.get('/option', ControllerEmployee.list);
route.put('/attendance/:type', ControllerEmployee.attendanceEmployee);
route.put('/salary-detail/:uuid', ControllerEmployee.updateSalaryDetail);
route.get('/salary-detail/:uuid', ControllerEmployee.getSalaryDetail);
route.put('/personal-detail/:uuid', ControllerEmployee.update);
route.get('/personal-detail/:uuid', ControllerEmployee.getPersonaldetail);

module.exports = route