const ControllerLoan = require('../../controllers/loan');
const MiddlewareAuth = require('../../middlewares/auth');
const route = require('express').Router()

/**
 * @swagger
 * /td-payroll/loan/{type}:
 *   get:
 *     summary: Get list of loans, advance salary, or loan name options
 *     description: |
 *       Retrieve data based on type:
 *       - "loan": Paginated list of regular loans
 *       - "advance-salary": Paginated list of salary advances
 *       - "option": List of loan names formatted as options (for dropdowns/selects)
 *     tags: [Loan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [loan, advance-salary, option]
 *         description: Type of data to retrieve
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
 *         name: isSalaryAdvance
 *         schema:
 *           type: boolean
 *         description: Filter by salary advance flag (true for advance salary, false for regular loans)
 *       - in: query
 *         name: loanNameUuid
 *         schema:
 *           type: string
 *         description: Filter by loan name UUID (only for type "loan" or "advance-salary")
 *       - in: query
 *         name: loanType
 *         schema:
 *           type: string
 *           enum: [loans, advance-salary]
 *         description: Filter loan names by type (only for type "option" - "loans" for regular loans, "advance-salary" for salary advances)
 *     responses:
 *       200:
 *         description: |
 *           Success response. Response format depends on type parameter:
 *           - For type="loan" or "advance-salary": Returns paginated list of loans with pagination info
 *           - For type="option": Returns array of loan name options (for dropdowns)
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - type: object
 *                   description: Response for type="loan" or "advance-salary"
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           uuid:
 *                             type: string
 *                             example: "123e4567-e89b-12d3-a456-426614174000"
 *                           loanNumber:
 *                             type: string
 *                             example: "LN-2024-001"
 *                           loanAmount:
 *                             type: string
 *                             example: "10000"
 *                           instalmentAmount:
 *                             type: string
 *                             example: "1000"
 *                           paidOffInstalment:
 *                             type: integer
 *                             example: 10
 *                           isSalaryAdvance:
 *                             type: boolean
 *                             example: false
 *                           disbursementDate:
 *                             type: string
 *                             format: date
 *                             example: "2024-01-01"
 *                           deductionStartDate:
 *                             type: string
 *                             format: date
 *                             example: "2024-02-01"
 *                           reason:
 *                             type: string
 *                             example: "Personal loan"
 *                           LoanName:
 *                             type: object
 *                             properties:
 *                               uuid:
 *                                 type: string
 *                               name:
 *                                 type: string
 *                                 example: "Personal Loan"
 *                           Employee:
 *                             type: object
 *                             properties:
 *                               firstName:
 *                                 type: string
 *                               middleName:
 *                                 type: string
 *                               lastName:
 *                                 type: string
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                         limit:
 *                           type: integer
 *                         total:
 *                           type: integer
 *                         totalPages:
 *                           type: integer
 *                     message:
 *                       type: string
 *                       example: Success
 *                 - type: object
 *                   description: Response for type="option" (loan name options)
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           value:
 *                             type: string
 *                             example: "123e4567-e89b-12d3-a456-426614174000"
 *                             description: Loan name UUID (use this as loanNameUuid in loan creation)
 *                           label:
 *                             type: string
 *                             example: "Personal Loan"
 *                             description: Name of the loan type
 *                           perquisiteRate:
 *                             type: string
 *                             nullable: true
 *                             example: "2.5"
 *                             description: Perquisite rate percentage (if applicable)
 *                     message:
 *                       type: string
 *                       example: Success
 *       401:
 *         description: Unauthorized
 */
route.get('/:type', ControllerLoan.getLoan);

/**
 * @swagger
 * /td-payroll/loan/{type}:
 *   post:
 *     summary: Create a new loan or advance salary
 *     description: Create a new loan or advance salary. Type can be "loan" for regular loans or "advance-salary" for salary advances.
 *     tags: [Loan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [loan, advance-salary]
 *         description: Type of loan to create
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - loanNameUuid
 *               - employeeUuid
 *               - loanAmount
 *               - disbursementDate
 *               - reason
 *             properties:
 *               loanNameUuid:
 *                 type: string
 *                 example: "123e4567-e89b-12d3-a456-426614174000"
 *                 description: UUID of the loan name/type
 *               employeeUuid:
 *                 type: string
 *                 example: "123e4567-e89b-12d3-a456-426614174001"
 *                 description: UUID of the employee
 *               loanAmount:
 *                 type: string
 *                 example: "10000"
 *                 description: Total loan amount
 *               instalmentAmount:
 *                 type: string
 *                 example: "1000"
 *                 description: Amount per installment (if not provided, will be calculated)
 *               disbursementDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-01"
 *                 description: Date when loan is disbursed
 *               deductionStartDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-02-01"
 *                 description: Date when deduction starts (defaults to disbursementDate if not provided)
 *               reason:
 *                 type: string
 *                 example: "Personal loan for emergency"
 *                 description: Reason for the loan
 *               isSalaryAdvance:
 *                 type: boolean
 *                 example: false
 *                 description: Whether this is a salary advance (automatically set based on type)
 *               exemptFromPerquisite:
 *                 type: boolean
 *                 example: false
 *                 description: Whether loan is exempt from perquisite tax
 *               perquisiteRate:
 *                 type: string
 *                 nullable: true
 *                 example: "2.5"
 *                 description: Perquisite rate percentage (if applicable)
 *     responses:
 *       200:
 *         description: Loan created successfully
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
 *                   example: "Loan created successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: Bad request - Validation error
 *       401:
 *         description: Unauthorized - Missing or invalid token
 */
route.post('/:type', ControllerLoan.createLoan);

/**
 * @swagger
 * /td-payroll/loan/find/{uuid}:
 *   get:
 *     summary: Get a single loan by UUID
 *     description: Retrieve details of a specific loan by its UUID
 *     tags: [Loan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the loan
 *     responses:
 *       200:
 *         description: Loan details retrieved successfully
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
 *                     loanNumber:
 *                       type: string
 *                     loanAmount:
 *                       type: string
 *                     instalmentAmount:
 *                       type: string
 *                     paidOffInstalment:
 *                       type: integer
 *                     isSalaryAdvance:
 *                       type: boolean
 *                     LoanName:
 *                       type: object
 *                     Employee:
 *                       type: object
 *                 message:
 *                   type: string
 *                   example: Success
 *       404:
 *         description: Loan not found
 */
route.get('/find/:uuid', ControllerLoan.getLoan);

/**
 * @swagger
 * /td-payroll/loan/pause-loan/{uuid}:
 *   post:
 *     summary: Pause a loan
 *     description: Create a pause record for a loan, temporarily stopping deductions
 *     tags: [Loan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the loan to pause
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-03-01"
 *                 description: Start date of the pause period
 *               endDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-03-31"
 *                 description: End date of the pause period
 *               reason:
 *                 type: string
 *                 example: "Employee on leave"
 *                 description: Reason for pausing the loan
 *     responses:
 *       200:
 *         description: Loan paused successfully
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
 *                   example: "Loan paused successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: Bad request - Validation error
 *       404:
 *         description: Loan not found
 */
route.post('/pause-loan/:uuid', ControllerLoan.createLoan);

/**
 * @swagger
 * /td-payroll/loan/pause-loan/{uuid}:
 *   get:
 *     summary: Get loan pause information
 *     description: Retrieve pause information for a specific loan
 *     tags: [Loan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the loan
 *     responses:
 *       200:
 *         description: Loan pause information retrieved successfully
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
 *                     loanUuid:
 *                       type: string
 *                     startDate:
 *                       type: string
 *                       format: date
 *                     endDate:
 *                       type: string
 *                       format: date
 *                     reason:
 *                       type: string
 *                 message:
 *                   type: string
 *                   example: Success
 *       404:
 *         description: Loan pause not found
 */
route.get('/pause-loan/:uuid', ControllerLoan.getLoanPause);

/**
 * @swagger
 * /td-payroll/loan/loan-payment/{uuid}/revert:
 *   put:
 *     summary: Revert or re-revert a manual loan payment
 *     description: Toggle the revert status of a manual loan payment. Only manual payments (not from payrun) can be reverted. Cannot revert if payrun for that month is already paid.
 *     tags: [Loan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the loan payment to revert
 *     responses:
 *       200:
 *         description: Payment reverted/re-reverted successfully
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
 *                   example: "Payment has been reverted successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: Bad request - Cannot revert payrun payment or payrun already paid
 *       404:
 *         description: Loan payment not found
 */
route.put('/loan-payment/:uuid/revert', ControllerLoan.revertLoanPayment);

/**
 * @swagger
 * /td-payroll/loan/{type}/{uuid}:
 *   get:
 *     summary: Get detailed loan information with payment schedule
 *     description: Retrieve detailed loan information including payment schedule, summary, and payment history. Type should be "loan-payment" for payment details.
 *     tags: [Loan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [loan-payment, admin-portal]
 *         description: Type of detail to retrieve
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the loan or employee (for admin-portal)
 *       - in: query
 *         name: isSalaryAdvance
 *         schema:
 *           type: boolean
 *         description: Filter by salary advance (for admin-portal type)
 *     responses:
 *       200:
 *         description: Loan details retrieved successfully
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
 *                     loanDetails:
 *                       type: object
 *                       description: Basic loan information
 *                     paymentSchedule:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           installmentNumber:
 *                             type: integer
 *                           date:
 *                             type: string
 *                             format: date
 *                           amountRepaid:
 *                             type: number
 *                           expectedAmount:
 *                             type: number
 *                           totalAmountRepaid:
 *                             type: number
 *                           remainingAmount:
 *                             type: number
 *                           status:
 *                             type: string
 *                             enum: [paid, unpaid]
 *                     summary:
 *                       type: object
 *                       properties:
 *                         loanAmount:
 *                           type: number
 *                         totalAmountRepaid:
 *                           type: number
 *                         remainingAmount:
 *                           type: number
 *                         totalInstalments:
 *                           type: integer
 *                         paidInstalments:
 *                           type: integer
 *                         unpaidInstalments:
 *                           type: integer
 *                         nextPaymentDate:
 *                           type: string
 *                           format: date
 *                           nullable: true
 *                 message:
 *                   type: string
 *                   example: Success
 *       404:
 *         description: Loan not found
 */
route.get('/:type/:uuid', ControllerLoan.getDetailLoan);

/**
 * @swagger
 * /td-payroll/loan/{type}/{uuid}:
 *   put:
 *     summary: Update an existing loan or advance salary
 *     description: Update an existing loan or advance salary. Type should be "loans" for regular loans or advance salary.
 *     tags: [Loan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [loans]
 *         description: Type of loan to update (must be "loans")
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the loan to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - loanNameUuid
 *               - employeeUuid
 *               - loanAmount
 *               - disbursementDate
 *               - reason
 *             properties:
 *               loanNameUuid:
 *                 type: string
 *                 example: "123e4567-e89b-12d3-a456-426614174000"
 *                 description: UUID of the loan name/type
 *               employeeUuid:
 *                 type: string
 *                 example: "123e4567-e89b-12d3-a456-426614174001"
 *                 description: UUID of the employee
 *               loanAmount:
 *                 type: string
 *                 example: "12000"
 *                 description: Updated total loan amount
 *               instalmentAmount:
 *                 type: string
 *                 example: "1200"
 *                 description: Updated amount per installment
 *               disbursementDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-15"
 *                 description: Updated disbursement date
 *               deductionStartDate:
 *                 type: string
 *                 format: date
 *                 example: "2024-02-15"
 *                 description: Updated deduction start date
 *               reason:
 *                 type: string
 *                 example: "Updated reason for loan"
 *                 description: Updated reason for the loan
 *               isSalaryAdvance:
 *                 type: boolean
 *                 example: false
 *                 description: Whether this is a salary advance
 *               exemptFromPerquisite:
 *                 type: boolean
 *                 example: false
 *                 description: Whether loan is exempt from perquisite tax
 *               perquisiteRate:
 *                 type: string
 *                 nullable: true
 *                 example: "2.5"
 *                 description: Perquisite rate percentage (if applicable)
 *     responses:
 *       200:
 *         description: Loan updated successfully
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
 *                   example: "Loan updated successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: Bad request - Validation error or loan has payments
 *       401:
 *         description: Unauthorized - Missing or invalid token
 *       404:
 *         description: Loan not found
 */
route.put('/:type/:uuid', ControllerLoan.updateLoan);

/**
 * @swagger
 * /td-payroll/loan/{type}/{uuid}:
 *   delete:
 *     summary: Delete a loan or advance salary
 *     description: Permanently delete a loan or advance salary and all related records (payments, pauses). Type should be "loans-detail".
 *     tags: [Loan]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [loans-detail]
 *         description: Type of loan to delete (must be "loans-detail")
 *       - in: path
 *         name: uuid
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the loan to delete
 *     responses:
 *       200:
 *         description: Loan deleted successfully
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
 *                   example: "Loan deleted successfully"
 *                 message:
 *                   type: string
 *                   example: Success
 *       401:
 *         description: Unauthorized - Missing or invalid token
 *       404:
 *         description: Loan not found
 */
route.delete('/:type/:uuid', ControllerLoan.deleteLoan);
// route.put('/name/:uuid', ControllerLoan.updateLoanName);
// route.delete('/name/:uuid', ControllerLoan.deleteLoanName);

module.exports = route