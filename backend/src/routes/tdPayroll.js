const route = require("express").Router();
const RouteTdPayrollTamplates = require('./tdPayroll/setting/templates')
const RouteAuth = require('./tdPayroll/auth')
const RouteCountry = require('./tdPayroll/configuration/country')
const RouteState = require('./tdPayroll/configuration/state')
const RouteIndustry = require('./tdPayroll/configuration/industry')
const RouteCity = require('./tdPayroll/configuration/city')
const RouteOrganization = require('./tdPayroll/setting/organization');
const RouteEmployee = require('./tdPayroll/userAndRole/employee');
const RoutePaySchedule = require('./tdPayroll/setting/paySchedule');
const RouteLeaveAndAttendance = require('./tdPayroll/setting/leaveAndAttendance');
const RouteTax = require('./tdPayroll/setting/tax');
const RouteStatutoryComponent = require('./tdPayroll/setting/statutoryComponent');
const RouteSalaryComponent = require('./tdPayroll/setting/salaryComponent');
const RouteLoan = require('./tdPayroll/loan');
const RouteSenderEmailPreference = require('./tdPayroll/setting/senderEmailPreference');
const RoutePayrun = require('./tdPayroll/setting/payrun');
const RouteEmployeePortal = require('./tdPayroll/userAndRole/employeePortal');
const RouteApproval = require('./tdPayroll/approval');
const RouteReport = require('./tdPayroll/report');
const RouteRegulation = require('./tdPayroll/regulation');
const RouteLeave = require('./tdPayroll/leave');
const RouteDocumnent = require('./tdPayroll/document');
const RouteUserAndRole = require('./tdPayroll/setting/userAndRole.js');
const RouteAttendanceSummary = require('./tdPayroll/attendanceSummary');

const MiddlewareAuth = require("../middlewares/auth");
const ControllerEmployee = require("../controllers/employee");
const ControllerSenderEmailPreference = require("../controllers/senderEmailPreference");
const ControllerUserAndRole = require("../controllers/userAndRole.js");

route.use('/countries', RouteCountry)
route.use('/states', RouteState)
route.use('/industry', RouteIndustry)
route.use('/city', RouteCity)

route.use('/auth', RouteAuth)
route.get('/invitation-validation-employee', MiddlewareAuth.authenticationInviteEmployee, ControllerEmployee.invitationValidation);
route.get('/invitation-validation-user', MiddlewareAuth.authenticationInviteUser, ControllerUserAndRole.validationInvitation);
route.get('/invitation-sender-email', MiddlewareAuth.authenticationInviteSenderEmailPreference, ControllerSenderEmailPreference.invitationValidation);
route.use('/organization', MiddlewareAuth.authentication, RouteOrganization)
route.use('/tax', MiddlewareAuth.authentication, RouteTax)
route.use('/loan', MiddlewareAuth.authentication, RouteLoan)
route.use('/pay-schedule', MiddlewareAuth.authentication, RoutePaySchedule)
route.use('/statutory-component', MiddlewareAuth.authentication, RouteStatutoryComponent)
route.use('/employee', MiddlewareAuth.authentication, RouteEmployee)
route.use('/approval', MiddlewareAuth.authentication, RouteApproval)
route.use('/employee-portal', MiddlewareAuth.authentication, RouteEmployeePortal)
route.use('/salary-component', MiddlewareAuth.authentication, RouteSalaryComponent)
route.use('/leave-and-attendance', MiddlewareAuth.authentication, RouteLeaveAndAttendance)
route.use('/sender-email-preference', MiddlewareAuth.authentication, RouteSenderEmailPreference)
route.use('/payrun', MiddlewareAuth.authentication, RoutePayrun)
route.use('/report', MiddlewareAuth.authentication, RouteReport)
route.use('/regulation', MiddlewareAuth.authentication, RouteRegulation)
route.use('/document', MiddlewareAuth.authentication, RouteDocumnent)
route.use('/leave-employee', MiddlewareAuth.authentication, RouteLeave)
route.use('/setting-templates', RouteTdPayrollTamplates)
route.use('/user-and-role', MiddlewareAuth.authentication, RouteUserAndRole)
route.use('/attendance-summary', MiddlewareAuth.authentication, RouteAttendanceSummary)

module.exports = route;