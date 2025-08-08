const route = require("express").Router();
const RouteTdPayrollTamplates = require('./tdPayroll/setting/tamplates')
const RouteAuth = require('./tdPayroll/auth/auth')

route.use('/auths', RouteAuth)
route.use('/setting-tamplates', RouteTdPayrollTamplates)

module.exports = route;