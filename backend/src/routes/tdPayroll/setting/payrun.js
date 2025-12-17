const route = require("express").Router();
const ControllerPayrun = require("../../../controllers/payrun");
const MiddlewareAuth = require("../../../middlewares/auth");

route.get('/', ControllerPayrun.getData);
route.post('/', ControllerPayrun.create);
route.put('/', MiddlewareAuth.casl("Payroll Run", "Edit"), ControllerPayrun.update);
route.get('/poi-exit', ControllerPayrun.getPoiExit);
route.get('/download-payrun', ControllerPayrun.downloadPayrun);
route.get('/download-payrun-history', ControllerPayrun.getDownloadPayrunHistory);
route.get('/history/:uuid', ControllerPayrun.getPayrunHistoryDetail);
route.post('/prior-payrun-detail', ControllerPayrun.createPriorPayrunDetail);
route.post('/prior-payrun', ControllerPayrun.createPriorPayrun);
route.delete('/:uuid', ControllerPayrun.deletePayrun);
route.get('/:type', ControllerPayrun.getData);
route.post('/:uuid', ControllerPayrun.create);
route.post('/prior-payrun-detail/:selectedPeriod', ControllerPayrun.createPriorPayrunDetail);
route.get('/detail-employee/:uuid', ControllerPayrun.getDataEmployee);
route.post('/detail-employee/:uuid', ControllerPayrun.createDataEmployee);
route.delete('/detail-employee/:uuid', ControllerPayrun.delete);
route.post('/initiate-exit/:uuid', ControllerPayrun.createInitiateExit);
route.get('/initiate-exit/:uuid', ControllerPayrun.findInitiateExit);
route.post('/poi-exit/:uuid', ControllerPayrun.createPoiExit);
route.get('/poi-exit/:uuid', ControllerPayrun.getPoiExit);
route.post('/:type/:uuid', ControllerPayrun.changeStatusEmployee);
route.delete('/:type/:uuid', ControllerPayrun.changeStatusEmployee);

module.exports = route;