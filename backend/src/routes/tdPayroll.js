const route = require("express").Router();
const RouteTdPayrollTamplates = require('./tdPayroll/setting/templates')
const RouteAuth = require('./tdPayroll/auth/auth')

route.use('/auths', RouteAuth)
route.use('/setting-templates', RouteTdPayrollTamplates)

module.exports = route;