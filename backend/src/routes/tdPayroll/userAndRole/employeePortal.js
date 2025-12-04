const route = require('express').Router();
const uploadHelper = require('../../../../helper/uploadFile');
const ControllerEmployee = require('../../../controllers/employee');
const ControllerEmployeePortal = require('../../../controllers/employeePortal');
const ControllerLoan = require('../../../controllers/loan');
const uploadProfile = uploadHelper("reimbursementEmployeePortal", "uploads", null, false, true);

route.post('/attendance-detail', ControllerEmployee.getAttendanceDetail);

/**
 * @swagger
 * /td-payroll/employee-portal/reimbursement:
 *   get:
 *     summary: Get list of reimbursement claims
 *     description: |
 *       Retrieve a paginated list of reimbursement claims.
 *       - For employee portal: Returns claims for logged-in employee only (uses employeeUuid from JWT)
 *       - For admin: Can filter by employeeUuid via query parameter to view any employee's claims
 *     tags: [Reimbursement]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *         description: Filter by employee UUID (for admin portal only)
 *     responses:
 *       200:
 *         description: List of reimbursement claims retrieved successfully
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
 *                       claimNumber:
 *                         type: string
 *                         example: "CLAIM-00001"
 *                       claimDate:
 *                         type: string
 *                         format: date
 *                         example: "2024-01-15"
 *                       status:
 *                         type: string
 *                         enum: [submitted, approve, reject, recalled]
 *                         example: "submitted"
 *                       totalAmount:
 *                         type: string
 *                         example: "5000.00"
 *                       approvedAmount:
 *                         type: string
 *                         example: "0.00"
 *                       bills:
 *                         type: array
 *                         items:
 *                           type: object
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
 */
route.get('/:type', ControllerEmployeePortal.get);

/**
 * @swagger
 * /td-payroll/employee-portal/reimbursement:
 *   post:
 *     summary: Create a new reimbursement claim (Employee raise)
 *     description: |
 *       Create a new reimbursement claim. This endpoint is for employees to raise reimbursement requests.
 *       - Employee portal: Automatically uses logged-in employee from JWT token
 *       - Admin portal: Can create for any employee by providing employeeUuid in query parameter
 *       - Supports file uploads for bill attachments (multipart/form-data)
 *     tags: [Reimbursement]
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - in: query
 *         name: employeeUuid
 *         schema:
 *           type: string
 *         description: Employee UUID (for admin portal only, optional for employee portal)
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - claimDate
 *               - bills
 *             properties:
 *               claimDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-15"
 *                 description: Date of the reimbursement claim
 *               bills:
 *                 type: string
 *                 description: JSON string array of bills
 *                 example: '[{"reimbursementUuid":"uuid","billDate":"2024-01-10","billNo":"BILL001","billAmount":"1000","remarks":"Travel expense"}]'
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: |
 *                   Bill attachment files. Use field names like:
 *                   - file_0, file_1, etc. for first bill's attachments
 *                   - file_1, file_2, etc. for second bill's attachments
 *     responses:
 *       200:
 *         description: Reimbursement claim created successfully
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
 *                   example: "Reimbursement claim created successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: |
 *           Bad request - Validation error:
 *           - Insufficient balance in reimbursement component
 *           - Invalid bill data
 *           - Missing required fields
 *       404:
 *         description: Salary component not found
 */
route.post(
    "/:type",
    uploadProfile.any(),
    ControllerEmployeePortal.create
);

route.get('/loan/:type', ControllerLoan.getLoan);
route.get('/personal-detail/:type', ControllerEmployee.getPersonalDetail);

/**
 * @swagger
 * /td-payroll/employee-portal/reimbursement/{uuid}:
 *   put:
 *     summary: Update reimbursement claim (Employee update)
 *     description: |
 *       Update an existing reimbursement claim. Employees can only update their own claims.
 *       - Supports file uploads for bill attachments (multipart/form-data)
 *       - Can update bills, claim date, and attachments
 *     tags: [Reimbursement]
 *     security:
 *       - bearerAuth: []
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the reimbursement claim to update
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - claimDate
 *               - bills
 *             properties:
 *               claimDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-15"
 *               bills:
 *                 type: string
 *                 description: JSON string array of updated bills
 *                 example: '[{"reimbursementUuid":"uuid","billDate":"2024-01-10","billNo":"BILL001","billAmount":"1200","remarks":"Updated travel expense"}]'
 *               deletedFiles:
 *                 type: string
 *                 description: JSON string array of filenames to delete
 *                 example: '["old-file.pdf"]'
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: New attachment files to add
 *     responses:
 *       200:
 *         description: Reimbursement claim updated successfully
 *       400:
 *         description: Bad request - Validation error
 *       403:
 *         description: Forbidden - Not authorized to update this claim
 *       404:
 *         description: Reimbursement claim not found
 */
route.put(
  "/:type/:uuid",
  uploadProfile.any(),
  ControllerEmployeePortal.modify
);

/**
 * @swagger
 * /td-payroll/employee-portal/reimbursement/{uuid}:
 *   get:
 *     summary: Get reimbursement claim details
 *     description: Retrieve detailed information of a specific reimbursement claim including bills and attachments
 *     tags: [Reimbursement]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the reimbursement claim
 *     responses:
 *       200:
 *         description: Reimbursement claim details retrieved successfully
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
 *                     claimNumber:
 *                       type: string
 *                       example: "CLAIM-00001"
 *                     claimDate:
 *                       type: string
 *                       format: date
 *                     status:
 *                       type: string
 *                       enum: [submitted, approve, reject, recalled]
 *                     totalAmount:
 *                       type: string
 *                     approvedAmount:
 *                       type: string
 *                     bills:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           uuid:
 *                             type: string
 *                           billDate:
 *                             type: string
 *                             format: date
 *                           billNo:
 *                             type: string
 *                           billAmount:
 *                             type: string
 *                           remarks:
 *                             type: string
 *                           attachments:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 filename:
 *                                   type: string
 *                                 url:
 *                                   type: string
 *                                 extension:
 *                                   type: string
 *                 message:
 *                   type: string
 *                   example: Success
 *       404:
 *         description: Reimbursement claim not found
 */
route.get('/:type/:uuid', ControllerEmployeePortal.get);

module.exports = route;