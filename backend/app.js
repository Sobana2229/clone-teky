if(!process.env.NODE_ENV) {
  require('dotenv').config({path: ['.env']})
}
const express = require("express");
const cors = require('cors')
const path = require("path");
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const port = process.env.PORT || 3000
const RouteIndex = require('./src/routes/index')
const MiddlewareError = require('./src/middlewares/error')

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Tekydoct Payroll API',
      version: '1.0.0',
      description: 'API Documentation for Tekydoct Payroll System',
      contact: {
        name: 'API Support',
        email: 'support@tekydoct.com'
      }
    },
    servers: [
      {
        url: process.env.SWAGGER_SERVER_URL || `http://localhost:${port}`,
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server',
      },
      ...(process.env.NODE_ENV !== 'production' ? [{
        url: `http://localhost:${port}`,
        description: 'Local development server',
      }] : []),
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token obtained from login endpoint'
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication endpoints'
      },
      {
        name: 'Employee',
        description: 'Employee management endpoints'
      },
      {
        name: 'Leave',
        description: 'Leave request management endpoints'
      },
      {
        name: 'Regulation',
        description: 'Attendance regulation request endpoints'
      },
      {
        name: 'Reimbursement',
        description: 'Reimbursement claim management endpoints'
      },
      {
        name: 'Loan',
        description: 'Loan and advance salary management endpoints'
      },
    ],
  },
  apis: ['./src/routes/**/*.js'], // Path to API routes
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use(cors())
app.use(express.urlencoded({extended : false}))
app.use(express.json({limit: "100mb"}))
app.use(express.static(path.join(__dirname, "public")));

// Swagger UI endpoint
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Tekydoct Payroll API Documentation'
}));

app.get("/check-health", (_, res) => {
  res.status(200).json({ message: 'connect' });
});
app.use(RouteIndex)
app.use(MiddlewareError.error);
// app.get("*", (_, res) => {
//   res.status(404).send('maintenance');
// });

app.listen(port, () => {
  console.log(`http://localhost:${port}`);
});
