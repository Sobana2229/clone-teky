const route = require('express').Router()
const RouteZohoWebHooks = require('./zoho/zohoWebHooks')
const ControllerZoho= require('../controllers/zoho')
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() }); 

// route.get("/auth", ControllerZoho.auth)
// route.get("/callback", ControllerZoho.zohoPeopleCallback)
// route.use('/webhooks', RouteZohoWebHooks)
// route.post("/employees", ControllerZoho.fetchEmployees)
// route.post("/bulk-employee-details", ControllerZoho.fetchEmployeesByIdWithAttandance)
// route.post("/employees-seating-locations", ControllerZoho.updateEmployeeSeatingLocation)
// route.get("/employees-fields", ControllerZoho.fetchEmployeesFields)
// route.get("/refresh-token", ControllerZoho.refreshToken)
// route.get("/zoho-leaves", ControllerZoho.fetchZohoLeaves)
// route.post("/zoho-attandance", ControllerZoho.fetchZohoAttandance)
// route.post("/zoho-timesheet", ControllerZoho.fetchZohoTimesheet)
// route.get("/zoho-organization", ControllerZoho.fetchZohoOrganization)
// route.get("/zoho-company-structure", ControllerZoho.fetchZohoCompanyStructure)
// route.get("/zoho-user-role", ControllerZoho.fetchZohoUserAndRole)
// route.post("/zoho-los-leaves", ControllerZoho.fetchLossOfPayDetails)
// route.post("/save-logo-organization", upload.single("image"), ControllerZoho.saveUploadImgLogoOrganizations)
// route.get("/show-logo-organization/:id", ControllerZoho.showLogoOrganization)
// route.get("/show-employee-photo/:id", ControllerZoho.fetchEmployeePhotoById)

module.exports = route