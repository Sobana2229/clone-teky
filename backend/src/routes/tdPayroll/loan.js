const ControllerLoan = require('../../controllers/loan');
const MiddlewareAuth = require('../../middlewares/auth');
const route = require('express').Router()

route.get('/:type', ControllerLoan.getLoan);
route.post('/:type', ControllerLoan.createLoan);
route.get('/find/:uuid', ControllerLoan.getLoan);
route.post('/pause-loan/:uuid', ControllerLoan.createLoan);
route.get('/pause-loan/:uuid', ControllerLoan.getLoanPause);
route.get('/:type/:uuid', ControllerLoan.getDetailLoan);
route.put('/:type/:uuid', ControllerLoan.updateLoan);
route.delete('/:type/:uuid', ControllerLoan.deleteLoan);
// route.put('/name/:uuid', ControllerLoan.updateLoanName);
// route.delete('/name/:uuid', ControllerLoan.deleteLoanName);

module.exports = route