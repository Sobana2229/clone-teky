const route = require('express').Router()
const ControllerIndustry = require('../../../controllers/industry')

route.get('/', ControllerIndustry.list)

module.exports = route