const route = require("express").Router();
const ControllerRegulation = require("../../controllers/regulation");
const MiddlewareAuth = require("../../middlewares/auth");

// ✅ Conditional middleware: Skip permission check for employee-portal
const conditionalCasl = (path, permission) => {
  return async (req, res, next) => {
    // Skip permission check for employee-portal (employees can only access their own data)
    if (req.params.type === 'employee-portal') {
      return next();
    }
    // Apply permission check for admin-portal
    return MiddlewareAuth.casl(path, permission)(req, res, next);
  };
};

route.post('/:type', conditionalCasl("Attendance", "Create"), ControllerRegulation.create);
route.get('/:type', conditionalCasl("Attendance", "View"), ControllerRegulation.get);
route.get('/get-one/:uuid', conditionalCasl("Attendance", "View"), ControllerRegulation.getOne);
route.get('/:type/:uuid', conditionalCasl("Attendance", "View"), ControllerRegulation.get);
route.post('/:type/:uuid', conditionalCasl("Attendance", "Create"), ControllerRegulation.create);
route.put('/:type/:uuid', ControllerRegulation.update);

module.exports = route;