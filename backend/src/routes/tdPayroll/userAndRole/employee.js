const route = require('express').Router()
const ControllerEmployee = require('../../../controllers/employee');
const MiddlewareAuth = require('../../../middlewares/auth');

route.get('/', ControllerEmployee.getData);
route.post('/create', ControllerEmployee.create);
route.get('/lastest-employee/:uuid', ControllerEmployee.getData);
route.post('/attendance/:type', ControllerEmployee.createAttendanceEmployee);

/**
 * @swagger
 * /td-payroll/employee/employeeOptions:
 *   get:
 *     summary: Get list of employees as options
 *     description: Retrieve a list of all employees formatted as options (for dropdowns/selects). Only returns employees with completed setup (stepComplated = 3).
 *     tags: [Employee]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of employee options retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       value:
 *                         type: string
 *                         example: "123e4567-e89b-12d3-a456-426614174001"
 *                         description: Employee UUID (use this as employeeUuid in loan creation)
 *                       label:
 *                         type: string
 *                         example: "John Doe"
 *                         description: Full name of the employee (firstName + middleName + lastName)
 *                       additionalInfo:
 *                         type: string
 *                         example: "EMP001"
 *                         description: Employee ID
 *                 message:
 *                   type: string
 *                   example: Success
 *       401:
 *         description: Unauthorized - Missing or invalid token
 */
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
route.delete('/:uuid', ControllerEmployee.deleteEmployee);

module.exports = route