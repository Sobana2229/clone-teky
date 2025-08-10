const route = require('express').Router()
const ControllerState = require('../../../controllers/state')

route.get('/by-country/:countryId', ControllerState.get)

module.exports = route