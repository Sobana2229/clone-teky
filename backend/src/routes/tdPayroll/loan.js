const ControllerLoan = require('../../controllers/loan');

const route = require('express').Router()

route.get('/:type', ControllerLoan.getLoan);
route.post('/:type', ControllerLoan.createLoanName);
// route.put('/name/:uuid', ControllerLoan.updateLoanName);
// route.delete('/name/:uuid', ControllerLoan.deleteLoanName);

module.exports = route