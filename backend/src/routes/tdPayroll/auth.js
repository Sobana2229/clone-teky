const route = require('express').Router()
const ControllerAuth = require('../../controllers/auth')
const MiddlewareAuth = require('../../middlewares/auth')

route.post('/', ControllerAuth.login)
route.post('/logout', MiddlewareAuth.authentication, ControllerAuth.logout)

module.exports = route