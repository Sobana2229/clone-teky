const route = require('express').Router()
const ControllerZoho= require('../controllers/zoho')

route.get("/auth", ControllerZoho.auth)
route.get("/callback", ControllerZoho.zohoPeopleCallback)
route.get("/employees", ControllerZoho.fetchEmployees)
route.get("/refresh-token", ControllerZoho.refreshToken)
route.get("/zoho-leaves", ControllerZoho.fetchZohoLeaves)

module.exports = route