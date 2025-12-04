const route = require('express').Router()
const RouteEmployee = require('./userAndRole/employee.js')

const ControllerAuth = require('../../controllers/auth')
const MiddlewareAuth = require('../../middlewares/auth')

/**
 * @swagger
 * /td-payroll/auth:
 *   post:
 *     summary: User login
 *     description: Authenticate user and get access token. Supports User, Employee, and AdditionalUser types.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@example.com
 *                 description: User email address
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *                 description: User password
 *               remember:
 *                 type: boolean
 *                 example: false
 *                 description: If true, returns refresh token along with access token
 *     responses:
 *       200:
 *         description: Login successful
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
 *                     accessToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                       description: JWT access token (valid for 30 days)
 *                     refreshToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                       description: JWT refresh token (only returned if remember=true, valid for 72 hours)
 *                 message:
 *                   type: string
 *                   example: Success
 *       400:
 *         description: Bad request - Invalid credentials or validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Please check your email or password, try again.
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: User not found
 */
route.post('/', ControllerAuth.login);
route.get('/me', MiddlewareAuth.authentication, ControllerAuth.fetchMe);
route.post('/logout', MiddlewareAuth.authentication, ControllerAuth.logout);
route.post('/register', ControllerAuth.submitRegister)
route.post('/registration-otp', ControllerAuth.registerOtp)
route.post('/registration-resend-otp', ControllerAuth.resendOtp)
route.post('/forgot-password/:type', ControllerAuth.forgotPassword)

module.exports = route