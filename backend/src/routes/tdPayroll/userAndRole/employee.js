const route = require('express').Router()
const ControllerEmployee = require('../../../controllers/employee');
const MiddlewareAuth = require('../../../middlewares/auth');

route.get('/', ControllerEmployee.getData);
route.post('/create', ControllerEmployee.create);
route.get('/lastest-employee/:uuid', ControllerEmployee.getData);
route.post('/attendance/:type', ControllerEmployee.createAttendanceEmployee);
route.get('/:type', ControllerEmployee.get);
route.get('/today-data/:type', ControllerEmployee.getTodayData);
route.put('/salary-detail/:uuid', ControllerEmployee.updateSalaryDetail);
route.get('/salary-detail/:uuid', MiddlewareAuth.casl("Salary Details", "View"), ControllerEmployee.getSalaryDetail);
route.put('/salary-detail-revise/:uuid', ControllerEmployee.updateSalaryDetailRevise);
route.get('/salary-detail-revise/:uuid', MiddlewareAuth.casl("Salary Revision", "View"), ControllerEmployee.getSalaryDetailRevise);
route.put('/personal-detail/:uuid', ControllerEmployee.update);
route.get('/personal-detail/:uuid', MiddlewareAuth.casl("Basic And Personal Details", "View"), ControllerEmployee.getPersonalDetail);
route.get('/payment-information/:uuid', MiddlewareAuth.casl("Payment Information", "View"), ControllerEmployee.getPaymentInformation);
route.get('/work-shift/:uuid', ControllerEmployee.getWorkShift);
route.post('/reinvite/:uuid', MiddlewareAuth.authentication, ControllerEmployee.reinviteEmployee);
route.get('/:type/:uuid', ControllerEmployee.get);
route.post('/:type/:uuid', ControllerEmployee.create);

module.exports = route