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

/**
 * @swagger
 * /td-payroll/regulation/{type}:
 *   get:
 *     summary: Get list of regulations
 *     description: |
 *       Retrieve a paginated list of attendance regulations. Type can be:
 *       - "all": All regulations (admin portal)
 *       - "employee-portal": Regulations for logged-in employee only
 *     tags: [Regulation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, employee-portal]
 *         description: Type of regulations to retrieve
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           format: YYYY-MM
 *           example: "2024-01"
 *         description: Filter by period (month in YYYY-MM format)
 *       - in: query
 *         name: employeeUuid
 *         schema:
 *           type: string
 *         description: Filter by employee UUID (for admin portal)
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected, canceled, draft, all]
 *         description: Filter by status (use "all" to show all statuses)
 *     responses:
 *       200:
 *         description: List of regulations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       uuid:
 *                         type: string
 *                         example: "123e4567-e89b-12d3-a456-426614174000"
 *                       employeeUuid:
 *                         type: string
 *                         example: "123e4567-e89b-12d3-a456-426614174001"
 *                       dateFrom:
 *                         type: string
 *                         format: date
 *                         example: "2024-01-01"
 *                       dateTo:
 *                         type: string
 *                         format: date
 *                         example: "2024-01-05"
 *                       reason:
 *                         type: string
 *                         example: "Forgot to check in"
 *                       status:
 *                         type: string
 *                         enum: [pending, approved, rejected, canceled, draft]
 *                         example: "pending"
 *                       EmployeeRegilastionDetails:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             uuid:
 *                               type: string
 *                             date:
 *                               type: string
 *                               format: date
 *                             loggedCheckIn:
 *                               type: string
 *                               format: date-time
 *                             loggedCheckOut:
 *                               type: string
 *                               format: date-time
 *                             actualCheckIn:
 *                               type: string
 *                               format: date-time
 *                             actualCheckOut:
 *                               type: string
 *                               format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                 message:
 *                   type: string
 *                   example: Success
 *       401:
 *         description: Unauthorized
 */
route.get('/:type', conditionalCasl("Attendance", "View"), ControllerRegulation.get);

/**
 * @swagger
 * /td-payroll/regulation/get-one/{uuid}:
 *   get:
 *     summary: Get a single regulation by UUID
 *     description: Retrieve detailed information of a specific regulation by its UUID
 *     tags: [Regulation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the regulation
 *     responses:
 *       200:
 *         description: Regulation details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     uuid:
 *                       type: string
 *                     employeeUuid:
 *                       type: string
 *                     dateFrom:
 *                       type: string
 *                       format: date
 *                     dateTo:
 *                       type: string
 *                       format: date
 *                     reason:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [pending, approved, rejected, canceled, draft]
 *                     EmployeeRegilastionDetails:
 *                       type: array
 *                       items:
 *                         type: object
 *                 message:
 *                   type: string
 *                   example: Success
 *       404:
 *         description: Regulation not found
 */
route.get('/get-one/:uuid', conditionalCasl("Attendance", "View"), ControllerRegulation.getOne);

/**
 * @swagger
 * /td-payroll/regulation/{type}/{uuid}:
 *   get:
 *     summary: Get regulation by type and UUID
 *     description: Retrieve regulation details by type and UUID
 *     tags: [Regulation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, employee-portal]
 *         description: Type of regulation
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the regulation or employee (for employee-portal)
 *     responses:
 *       200:
 *         description: Regulation details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                 message:
 *                   type: string
 *                   example: Success
 */
route.get('/:type/:uuid', conditionalCasl("Attendance", "View"), ControllerRegulation.get);

/**
 * @swagger
 * /td-payroll/regulation/{type}:
 *   post:
 *     summary: Create a new regulation
 *     description: |
 *       Create a new attendance regulation request.
 *       
 *       **For Admin Portal (type="all"):**
 *       - Requires "Attendance" - "Create" permission
 *       - Must provide `employeeUuid` in request body (to create regulation for specific employee)
 *       - Can create regulation for any employee in the organization
 *       
 *       **For Employee Portal (type="employee-portal"):**
 *       - No permission check required (employees can only create for themselves)
 *       - Do NOT provide `employeeUuid` in request body (automatically uses logged-in employee from JWT token)
 *       - Can only create regulation for the logged-in employee
 *     tags: [Regulation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, employee-portal]
 *         description: |
 *           Type of regulation creation:
 *           - "all": Admin portal (requires employeeUuid in body)
 *           - "employee-portal": Employee self-service (uses logged-in employee automatically)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - dateFrom
 *               - dateTo
 *               - reason
 *             properties:
 *               employeeUuid:
 *                 type: string
 *                 example: "123e4567-e89b-12d3-a456-426614174001"
 *                 description: |
 *                   **Required only for type="all" (admin portal)**
 *                   UUID of the employee to create regulation for.
 *                   **Do NOT provide this for type="employee-portal"** (automatically uses logged-in employee)
 *               dateFrom:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-01"
 *                 description: Start date of regulation period (must be today or in the past)
 *               dateTo:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-05"
 *                 description: End date of regulation period (must be today or in the past, must be >= dateFrom)
 *               reason:
 *                 type: string
 *                 example: "Forgot to check in on multiple days"
 *                 description: Reason for the regulation request
 *               details:
 *                 type: array
 *                 description: Array of regulation details for each day (optional)
 *                 items:
 *                   type: object
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                       example: "2024-01-01"
 *                       description: Date for this detail (must be within dateFrom and dateTo)
 *                     loggedCheckIn:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-01T08:00:00"
 *                       description: Original logged check-in time
 *                     loggedCheckOut:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-01T17:00:00"
 *                       description: Original logged check-out time
 *                     actualCheckIn:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-01T08:30:00"
 *                       description: Actual/corrected check-in time
 *                     actualCheckOut:
 *                       type: string
 *                       format: date-time
 *                       example: "2024-01-01T17:30:00"
 *                       description: Actual/corrected check-out time
 *     responses:
 *       200:
 *         description: Regulation created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: string
 *                   example: "Employee regulation created successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: |
 *           Bad request - Validation error:
 *           - Missing employeeUuid (for type="all")
 *           - Future dates not allowed
 *           - Weekend conflicts
 *           - Holiday conflicts
 *           - Leave request conflicts
 *           - Time overlaps with existing regulations
 *       401:
 *         description: Unauthorized - Missing or invalid token, or missing permission (for type="all")
 *       404:
 *         description: Employee not found or organization working days not configured
 */
route.post('/:type', conditionalCasl("Attendance", "Create"), ControllerRegulation.create);

/**
 * @swagger
 * /td-payroll/regulation/{type}/{uuid}:
 *   post:
 *     summary: Create regulation for specific employee (alternative endpoint)
 *     description: |
 *       Alternative endpoint to create regulation by providing employee UUID in path instead of body.
 *       This endpoint works the same as POST /regulation/{type} but uses UUID from path parameter.
 *       
 *       **For Admin Portal (type="all"):**
 *       - Requires "Attendance" - "Create" permission
 *       - `uuid` in path = employee UUID to create regulation for
 *       
 *       **For Employee Portal (type="employee-portal"):**
 *       - No permission check required
 *       - `uuid` in path = employee UUID (must match logged-in employee)
 *       - Employee can only create regulation for themselves
 *     tags: [Regulation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, employee-portal]
 *         description: Type of regulation creation
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: |
 *           Employee UUID to create regulation for:
 *           - For type="all": Any employee UUID in organization
 *           - For type="employee-portal": Must be the logged-in employee's UUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - dateFrom
 *               - dateTo
 *               - reason
 *             properties:
 *               dateFrom:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-01"
 *                 description: Start date of regulation period (must be today or in the past)
 *               dateTo:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-05"
 *                 description: End date of regulation period (must be today or in the past, must be >= dateFrom)
 *               reason:
 *                 type: string
 *                 example: "Forgot to check in on multiple days"
 *                 description: Reason for the regulation request
 *               details:
 *                 type: array
 *                 description: Array of regulation details for each day (optional)
 *                 items:
 *                   type: object
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                     loggedCheckIn:
 *                       type: string
 *                       format: date-time
 *                     loggedCheckOut:
 *                       type: string
 *                       format: date-time
 *                     actualCheckIn:
 *                       type: string
 *                       format: date-time
 *                     actualCheckOut:
 *                       type: string
 *                       format: date-time
 *     responses:
 *       200:
 *         description: Regulation created successfully
 *       400:
 *         description: Bad request - Validation error
 *       401:
 *         description: Unauthorized - Missing permission or invalid token
 *       404:
 *         description: Employee not found or organization working days not configured
 */
route.post('/:type/:uuid', conditionalCasl("Attendance", "Create"), ControllerRegulation.create);

/**
 * @swagger
 * /td-payroll/regulation/{type}/{uuid}:
 *   put:
 *     summary: Update regulation or approve/reject regulation
 *     description: |
 *       Update regulation data or approve/reject a regulation request.
 *       - To approve/reject: Send only `status` field (requires "Attendance Regularization Requests" - "Approve" permission)
 *       - To update: Send `dateFrom`, `dateTo`, `reason`, and optionally `details` (requires "Attendance" - "Edit" permission)
 *     tags: [Regulation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, employee-portal]
 *         description: Type of regulation
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the regulation to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 description: Request body for approve/reject
 *                 required:
 *                   - status
 *                 properties:
 *                   status:
 *                     type: string
 *                     enum: [approved, rejected]
 *                     example: "approved"
 *                     description: New status for the regulation (only status field is required for approve/reject)
 *               - type: object
 *                 description: Request body for update regulation data
 *                 required:
 *                   - dateFrom
 *                   - dateTo
 *                   - reason
 *                 properties:
 *                   dateFrom:
 *                     type: string
 *                     format: date
 *                     example: "2024-01-01"
 *                     description: Updated start date (must be today or in the past)
 *                   dateTo:
 *                     type: string
 *                     format: date
 *                     example: "2024-01-05"
 *                     description: Updated end date (must be today or in the past, must be >= dateFrom)
 *                   reason:
 *                     type: string
 *                     example: "Updated reason for regulation"
 *                     description: Updated reason for the regulation
 *                   details:
 *                     type: array
 *                     description: Updated array of regulation details
 *                     items:
 *                       type: object
 *                       properties:
 *                         date:
 *                           type: string
 *                           format: date
 *                         loggedCheckIn:
 *                           type: string
 *                           format: date-time
 *                         loggedCheckOut:
 *                           type: string
 *                           format: date-time
 *                         actualCheckIn:
 *                           type: string
 *                           format: date-time
 *                         actualCheckOut:
 *                           type: string
 *                           format: date-time
 *     responses:
 *       200:
 *         description: |
 *           Success response. Message depends on operation:
 *           - "Employee regulation status updated successfully" (for approve/reject)
 *           - "Employee regulation updated successfully" (for data update)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: string
 *                   example: "Employee regulation status updated successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: Bad request - Validation error
 *       401:
 *         description: Unauthorized - Missing permission or invalid token
 *       404:
 *         description: Regulation not found
 */
route.put('/:type/:uuid', ControllerRegulation.update);

module.exports = route;