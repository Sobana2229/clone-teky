const route = require("express").Router();
const RouteTdPayrollTamplates = require('./setting/tamplates')

route.use('/setting-tamplates', RouteTdPayrollTamplates)

module.exports = route;