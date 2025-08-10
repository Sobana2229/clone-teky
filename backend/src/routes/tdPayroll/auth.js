const route = require('express').Router()
const ControllerAuth = require('../../controllers/auth')
const MiddlewareAuth = require('../../middlewares/auth')

route.post('/', ControllerAuth.login);
route.post('/logout', MiddlewareAuth.authentication, ControllerAuth.logout);
route.post('/register', ControllerAuth.submitRegister)
route.post('/registration-otp', ControllerAuth.registerOtp)

module.exports = route