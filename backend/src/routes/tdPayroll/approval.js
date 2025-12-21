const ControllerApproval = require('../../controllers/approval');
const route = require('express').Router()

/**
 * @swagger
 * /td-payroll/approval/reimbursement:
 *   get:
 *     summary: Get list of reimbursement claims for approval (Admin)
 *     description: |
 *       Retrieve a paginated list of all reimbursement claims for admin approval.
 *       Requires "Reimbursements" - "View" permission.
 *       - Can filter by employeeUuid
 *       - Can filter by period (date)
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
 *         name: employeeUuid
 *         schema:
 *           type: string
 *         description: Filter by employee UUID
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           format: date
 *           example: "2024-01-15"
 *         description: Filter by claim date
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
 *                       claimNumber:
 *                         type: string
 *                       claimDate:
 *                         type: string
 *                         format: date
 *                       status:
 *                         type: string
 *                         enum: [submitted, approve, reject, recalled]
 *                       totalAmount:
 *                         type: string
 *                       approvedAmount:
 *                         type: string
 *                       Employee:
 *                         type: object
 *                         properties:
 *                           uuid:
 *                             type: string
 *                           firstName:
 *                             type: string
 *                           lastName:
 *                             type: string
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
 *       401:
 *         description: Unauthorized - Missing "Reimbursements" - "View" permission
 */
route.get('/:type', ControllerApproval.get);

/**
 * @swagger
 * /td-payroll/approval/available-amount:
 *   get:
 *     summary: Get available reimbursement amount for employee and type
 *     description: |
 *       Calculate available reimbursement amount based on:
 *       - SalaryComponentReimbursement.amount (total allocated)
 *       - Sum of approved ReimbursementEmployeePortal.approvedAmount (used)
 *       - Returns: totalAmount - usedAmount = availableAmount
 *     tags: [Reimbursement]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: employeeUuid
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee UUID
 *       - in: query
 *         name: reimbursementTypeUuid
 *         required: true
 *         schema:
 *           type: string
 *         description: Reimbursement Type UUID
 *     responses:
 *       200:
 *         description: Available amount calculated successfully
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
 *                     totalAmount:
 *                       type: number
 *                       example: 100
 *                     usedAmount:
 *                       type: number
 *                       example: 25
 *                     availableAmount:
 *                       type: number
 *                       example: 75
 *                 message:
 *                   type: string
 *                   example: Success
 */
route.get('/available-amount', ControllerApproval.getAvailableAmount);

/**
 * @swagger
 * /td-payroll/approval/reimbursement/{uuid}:
 *   put:
 *     summary: Approve, reject, or edit reimbursement claim (Admin)
 *     description: |
 *       Admin can approve, reject, or edit reimbursement claims.
 *       Requires "Reimbursements" - "Edit" permission.
 *       
 *       **Approve (type="approve"):**
 *       - Must provide `amountApproved` in request body
 *       - `amountApproved` must be >= 0 and <= totalAmount
 *       - Updates status to "approve" and sets approvedAmount
 *       
 *       **Reject (type="reject"):**
 *       - Updates status to "reject"
 *       - No amountApproved needed
 *       
 *       **Edit (type="edit"):**
 *       - Updates status to "submitted" (returns to employee for editing)
 *       - No amountApproved needed
 *     tags: [Reimbursement]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [approve, reject, edit]
 *         description: Action to perform on the reimbursement claim
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the reimbursement claim
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 description: Request body for approve action
 *                 required:
 *                   - amountApproved
 *                 properties:
 *                   amountApproved:
 *                     type: number
 *                     example: 4500.00
 *                     description: |
 *                       Approved amount (required for approve action).
 *                       Must be >= 0 and <= totalAmount
 *               - type: object
 *                 description: Request body for reject or edit action
 *                 properties:
 *                   amountApproved:
 *                     type: number
 *                     nullable: true
 *                     description: Not required for reject/edit actions
 *     responses:
 *       200:
 *         description: |
 *           Success response. Message depends on action:
 *           - "Success update status to approve" (for approve)
 *           - "Success update status to reject" (for reject)
 *           - "Success update status to edit" (for edit)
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
 *                   example: "Success update status to approve"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: |
 *           Bad request - Validation error:
 *           - amountApproved is required for approve action
 *           - amountApproved cannot be negative
 *           - amountApproved cannot exceed totalAmount
 *       401:
 *         description: Unauthorized - Missing "Reimbursements" - "Edit" permission
 *       404:
 *         description: Reimbursement claim not found
 */
route.put('/:type/:uuid', ControllerApproval.modify);

module.exports = route