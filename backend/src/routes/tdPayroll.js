const route = require("express").Router();
const RouteTdPayrollTamplates = require('./tdPayroll/setting/templates')
const RouteAuth = require('./tdPayroll/auth')
const RouteCountry = require('./tdPayroll/configuration/country')
const RouteState = require('./tdPayroll/configuration/state')

route.use('/countries', RouteCountry)
route.use('/states', RouteState)

route.use('/auths', RouteAuth)
route.use('/setting-templates', RouteTdPayrollTamplates)

module.exports = route;