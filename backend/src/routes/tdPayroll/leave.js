const route = require("express").Router();
const ControllerLeave = require("../../controllers/leave");

/**
 * @swagger
 * /td-payroll/leave-employee/{type}:
 *   get:
 *     summary: Get leave types or list of leave requests
 *     description: |
 *       Retrieve data based on type:
 *       - Leave type name (e.g., "sick", "annual"): Returns leave types available in organization
 *       - "all": Returns paginated list of all leave requests (admin portal, requires "Leave" - "View" permission)
 *       - "list": Returns paginated list of leave requests (admin portal, requires "Leave" - "View" permission)
 *       - "employee": Returns paginated list of leave requests for logged-in employee
 *     tags: [Leave]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *         description: |
 *           Type of data to retrieve:
 *           - Leave type name: Returns leave types
 *           - "all": All leave requests (admin)
 *           - "list": List leave requests (admin)
 *           - "employee": Employee's leave requests
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination (for list types)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page (for list types)
 *     responses:
 *       200:
 *         description: |
 *           Success response. Format depends on type:
 *           - For leave type name: Array of leave types
 *           - For list types: Paginated list of leave requests
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - type: object
 *                   description: Response for leave type name
 *                   properties:
 *                     success:
 *                       type: boolean
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           uuid:
 *                             type: string
 *                           leaveName:
 *                             type: string
 *                             example: "Annual Leave"
 *                           leaveDays:
 *                             type: integer
 *                             example: 14
 *                 - type: object
 *                   description: Response for list types
 *                   properties:
 *                     success:
 *                       type: boolean
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           uuid:
 *                             type: string
 *                           employeeUuid:
 *                             type: string
 *                           dateFrom:
 *                             type: string
 *                             format: date
 *                           dateTo:
 *                             type: string
 *                             format: date
 *                           dayCount:
 *                             type: integer
 *                           reason:
 *                             type: string
 *                           status:
 *                             type: string
 *                             enum: [pending, approved, rejected, canceled, draft]
 *                           LeaveTypes:
 *                             type: object
 *                     pagination:
 *                       type: object
 *       401:
 *         description: Unauthorized - Missing permission or invalid token
 */
route.get('/:type', ControllerLeave.get);

/**
 * @swagger
 * /td-payroll/leave-employee/list/{type}:
 *   get:
 *     summary: Get list of leave requests
 *     description: |
 *       Retrieve a paginated list of leave requests.
 *       - "all": All leave requests (admin portal, requires "Leave" - "View" permission)
 *       - "employee": Leave requests for logged-in employee
 *       - Employee UUID in path: Leave requests for specific employee (admin portal)
 *     tags: [Leave]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, employee]
 *         description: Type of leave requests to retrieve
 *       - in: path
 *         name: uuid
 *         schema:
 *           type: string
 *         description: Employee UUID (for admin portal, when type="all")
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of leave requests retrieved successfully
 *       401:
 *         description: Unauthorized
 */
route.get('/list/:type', ControllerLeave.get);
route.get('/list/:type/:uuid', ControllerLeave.get);

/**
 * @swagger
 * /td-payroll/leave-employee/get-one/{uuid}:
 *   get:
 *     summary: Get a single leave request by UUID
 *     description: Retrieve detailed information of a specific leave request by its UUID
 *     tags: [Leave]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the leave request
 *     responses:
 *       200:
 *         description: Leave request details retrieved successfully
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
 *                     leaveUuid:
 *                       type: string
 *                     dateFrom:
 *                       type: string
 *                       format: date
 *                     dateTo:
 *                       type: string
 *                       format: date
 *                     dayCount:
 *                       type: integer
 *                     reason:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [pending, approved, rejected, canceled, draft]
 *                 message:
 *                   type: string
 *                   example: Success
 *       404:
 *         description: Leave request not found
 */
route.get('/get-one/:uuid', ControllerLeave.getOne);

/**
 * @swagger
 * /td-payroll/leave-employee/get-limit/{uuid}:
 *   get:
 *     summary: Get leave balance/limit for a leave type
 *     description: Retrieve leave balance information (allocated, used, remaining days) for a specific leave type and employee
 *     tags: [Leave]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the leave type
 *       - in: query
 *         name: tempUuid
 *         schema:
 *           type: string
 *         description: Employee UUID (optional, defaults to logged-in employee)
 *     responses:
 *       200:
 *         description: Leave balance information retrieved successfully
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
 *                     leaveType:
 *                       type: object
 *                       properties:
 *                         uuid:
 *                           type: string
 *                         leaveName:
 *                           type: string
 *                         allocatedDays:
 *                           type: integer
 *                     balance:
 *                       type: object
 *                       properties:
 *                         allocatedDays:
 *                           type: integer
 *                         usedDays:
 *                           type: integer
 *                         remainingDays:
 *                           type: integer
 *                         usagePercentage:
 *                           type: integer
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: Insufficient leave balance
 */
route.get('/get-limit/:uuid', ControllerLeave.getLimit);

/**
 * @swagger
 * /td-payroll/leave-employee/{type}:
 *   post:
 *     summary: Create a new leave request
 *     description: |
 *       Create a new leave request.
 *       
 *       **For Admin Portal (type="all"):**
 *       - Requires "Leave" - "Create" permission
 *       - Must provide `employeeUuid` in request body (to create leave for specific employee)
 *       - Can create leave for any employee in the organization
 *       
 *       **For Employee Portal (type="employee"):**
 *       - Requires "Leave" - "Create" permission
 *       - Do NOT provide `employeeUuid` in request body (automatically uses logged-in employee from JWT token)
 *       - Can only create leave for the logged-in employee
 *       
 *       **Validations:**
 *       - Cannot request leave on weekends (based on organization working days)
 *       - Cannot request leave on holidays
 *       - Cannot conflict with existing leave requests
 *       - Must have sufficient leave balance
 *     tags: [Leave]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, employee]
 *         description: |
 *           Type of leave creation:
 *           - "all": Admin portal (requires employeeUuid in body)
 *           - "employee": Employee self-service (uses logged-in employee automatically)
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
 *               - leaveUuid
 *             properties:
 *               employeeUuid:
 *                 type: string
 *                 example: "123e4567-e89b-12d3-a456-426614174001"
 *                 description: |
 *                   **Required only for type="all" (admin portal)**
 *                   UUID of the employee to create leave for.
 *                   **Do NOT provide this for type="employee"** (automatically uses logged-in employee)
 *               dateFrom:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-15"
 *                 description: Start date of leave period
 *               dateTo:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-20"
 *                 description: End date of leave period (must be >= dateFrom)
 *               reason:
 *                 type: string
 *                 example: "Family emergency"
 *                 description: Reason for the leave request
 *               leaveUuid:
 *                 type: string
 *                 example: "123e4567-e89b-12d3-a456-426614174002"
 *                 description: UUID of the leave type (e.g., Annual Leave, Sick Leave)
 *     responses:
 *       200:
 *         description: Leave request created successfully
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
 *                   example: "Leave request created successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: |
 *           Bad request - Validation error:
 *           - Missing required fields
 *           - Weekend conflicts
 *           - Holiday conflicts
 *           - Leave request conflicts
 *           - Insufficient leave balance
 *       401:
 *         description: Unauthorized - Missing or invalid token, or missing permission
 *       404:
 *         description: Employee not found, leave type not found, or organization working days not configured
 */
route.post('/:type', ControllerLeave.create);

/**
 * @swagger
 * /td-payroll/leave-employee/{type}/{uuid}:
 *   post:
 *     summary: Create leave request for specific employee (alternative endpoint)
 *     description: |
 *       Alternative endpoint to create leave by providing employee UUID in path instead of body.
 *       This endpoint works the same as POST /leave/{type} but uses UUID from path parameter.
 *     tags: [Leave]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [all, employee]
 *         description: Type of leave creation
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: |
 *           Employee UUID to create leave for:
 *           - For type="all": Any employee UUID in organization
 *           - For type="employee": Must be the logged-in employee's UUID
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
 *               - leaveUuid
 *             properties:
 *               dateFrom:
 *                 type: string
 *                 format: date
 *               dateTo:
 *                 type: string
 *                 format: date
 *               reason:
 *                 type: string
 *               leaveUuid:
 *                 type: string
 *     responses:
 *       200:
 *         description: Leave request created successfully
 *       400:
 *         description: Bad request - Validation error
 *       404:
 *         description: Employee not found or leave type not found
 */
route.post('/:type/:uuid', ControllerLeave.create);

/**
 * @swagger
 * /td-payroll/leave-employee/{uuid}:
 *   put:
 *     summary: Update leave request or approve/reject leave
 *     description: |
 *       Update leave data or approve/reject a leave request.
 *       - To approve/reject/cancel: Send only `status` field (requires "Leave Requests" - "Approve" permission for approve/reject, no permission needed for cancel)
 *       - To update: Send `dateFrom`, `dateTo`, `reason`, and optionally `leaveUuid` (requires "Leave" - "Edit" permission)
 *     tags: [Leave]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the leave request to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 description: Request body for approve/reject/cancel
 *                 required:
 *                   - status
 *                 properties:
 *                   status:
 *                     type: string
 *                     enum: [approved, rejected, canceled]
 *                     example: "approved"
 *                     description: |
 *                       New status for the leave request:
 *                       - "approved": Approve the leave (requires "Leave Requests" - "Approve" permission)
 *                       - "rejected": Reject the leave (requires "Leave Requests" - "Approve" permission)
 *                       - "canceled": Cancel the leave (no permission needed, employee can cancel their own leave)
 *               - type: object
 *                 description: Request body for update leave data
 *                 required:
 *                   - dateFrom
 *                   - dateTo
 *                   - reason
 *                 properties:
 *                   dateFrom:
 *                     type: string
 *                     format: date
 *                     example: "2024-01-15"
 *                     description: Updated start date
 *                   dateTo:
 *                     type: string
 *                     format: date
 *                     example: "2024-01-22"
 *                     description: Updated end date (must be >= dateFrom)
 *                   reason:
 *                     type: string
 *                     example: "Updated reason for leave"
 *                     description: Updated reason for the leave
 *                   leaveUuid:
 *                     type: string
 *                     description: Updated leave type UUID (optional)
 *     responses:
 *       200:
 *         description: |
 *           Success response. Message depends on operation:
 *           - "Leave request status updated successfully" (for approve/reject/cancel)
 *           - "Leave request updated successfully" (for data update)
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
 *                   example: "Leave request status updated successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: Bad request - Validation error
 *       401:
 *         description: Unauthorized - Missing permission or invalid token
 *       404:
 *         description: Leave request not found
 */
route.put('/:uuid', ControllerLeave.update);

module.exports = route;