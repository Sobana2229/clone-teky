const route = require('express').Router()
const ControllerZoho= require('../controllers/zoho')

route.get("/auth", ControllerZoho.auth)
route.get("/callback", ControllerZoho.zohoPeopleCallback)
route.get("/employees", ControllerZoho.fetchEmployees)
route.get("/refresh-token", ControllerZoho.refreshToken)

module.exports = route