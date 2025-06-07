const route = require('express').Router()
const RouteZoho = require('./zoho')
const RouteTdPayroll = require('./tdPayroll')

route.use('/zoho', RouteZoho)
route.use('/td-payroll', RouteTdPayroll)

module.exports = route