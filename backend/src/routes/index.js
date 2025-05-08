const route = require('express').Router()
const RouteZoho = require('./zoho')

route.use('/zoho', RouteZoho)

module.exports = route