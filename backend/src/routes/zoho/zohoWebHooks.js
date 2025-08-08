const route = require('express').Router()
const ControllerZoho= require('../../controllers/zoho')

route.post("/create-employee", ControllerZoho.zohoPeopleWebhookCreateEmployee)
route.post("/delete-employee", ControllerZoho.zohoPeopleWebhookDeleteEmployee)
route.post("/edit-employee", ControllerZoho.zohoPeopleWebhookUpdateEmployee)

module.exports = route