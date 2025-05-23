const route = require('express').Router()
const ControllerZoho= require('../controllers/zoho')

route.get("/auth", ControllerZoho.auth)
route.get("/callback", ControllerZoho.zohoPeopleCallback)
route.get("/employees", ControllerZoho.fetchEmployees)
route.get("/employees-fields", ControllerZoho.fetchEmployeesFields)
route.get("/refresh-token", ControllerZoho.refreshToken)
route.get("/zoho-leaves", ControllerZoho.fetchZohoLeaves)
route.get("/zoho-attandance", ControllerZoho.fetchZohoAttandance)
route.get("/zoho-timesheet", ControllerZoho.fetchZohoTimesheet)
route.get("/zoho-organization", ControllerZoho.fetchZohoOrganization)
route.get("/zoho-company-structure", ControllerZoho.fetchZohoCompanyStructure)
route.get("/zoho-user-role", ControllerZoho.fetchZohoUserAndRole)

module.exports = route