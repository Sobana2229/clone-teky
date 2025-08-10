const route = require('express').Router()
const ControllerCountry = require('../../../controllers/country')

route.get('/', ControllerCountry.list)
route.get('/:id', ControllerCountry.get)

module.exports = route