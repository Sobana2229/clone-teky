const route = require("express").Router();
const RouteTdPayrollTamplates = require('./tdPayroll/setting/templates')
const RouteAuth = require('./tdPayroll/auth')
const RouteCountry = require('./tdPayroll/configuration/country')
const RouteState = require('./tdPayroll/configuration/state')
const RouteIndustry = require('./tdPayroll/configuration/industry')
const RouteCity = require('./tdPayroll/configuration/city')
const RouteOrganization = require('./tdPayroll/setting/organization');
const RouteEmployee = require('./tdPayroll/userAndRole/employee');

const MiddlewareAuth = require("../middlewares/auth");

route.use('/countries', RouteCountry)
route.use('/states', RouteState)
route.use('/industry', RouteIndustry)
route.use('/city', RouteCity)

route.use('/auths', RouteAuth)
route.use('/organization', MiddlewareAuth.authentication, RouteOrganization)
route.use('/employee', MiddlewareAuth.authentication, RouteEmployee)
route.use('/setting-templates', RouteTdPayrollTamplates)

module.exports = route;