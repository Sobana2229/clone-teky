const route = require('express').Router()
const ControllerCity = require('../../../controllers/city')

route.get('/by-state/:stateId', ControllerCity.get)

module.exports = route