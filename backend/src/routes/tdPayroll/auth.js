const route = require('express').Router()
const RouteEmployee = require('./userAndRole/employee.js')

const ControllerAuth = require('../../controllers/auth')
const MiddlewareAuth = require('../../middlewares/auth')

route.post('/', ControllerAuth.login);
route.get('/me', MiddlewareAuth.authentication, ControllerAuth.fetchMe);
route.post('/logout', MiddlewareAuth.authentication, ControllerAuth.logout);
route.post('/register', ControllerAuth.submitRegister)
route.post('/registration-otp', ControllerAuth.registerOtp)
route.post('/registration-resend-otp', ControllerAuth.resendOtp)

route.use('/employee', MiddlewareAuth.authentication, RouteEmployee)

module.exports = route