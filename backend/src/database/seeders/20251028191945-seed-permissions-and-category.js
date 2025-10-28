'use strict';
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Permissions', null, {});
    await queryInterface.bulkDelete('CategoryPermissions', null, {});

    // Hardcode UUID untuk CategoryPermissions
    const CATEGORY_EMPLOYEE = '11111111-1111-1111-1111-111111111111';
    const CATEGORY_PAYROLL_RUN = '22222222-2222-2222-2222-222222222222';
    const CATEGORY_LOAN = '33333333-3333-3333-3333-333333333333';
    const CATEGORY_APPROVALS = '44444444-4444-4444-4444-444444444444';
    const CATEGORY_SETTINGS = '55555555-5555-5555-5555-555555555555';
    const CATEGORY_PREFERENCES = '66666666-6666-6666-6666-666666666666';
    const CATEGORY_REPORT = '77777777-7777-7777-7777-777777777777';
    const CATEGORY_DOCUMENTS = '88888888-8888-8888-8888-888888888888';

    // CategoryPermissions
    await queryInterface.bulkInsert('CategoryPermissions', [
      {
        uuid: CATEGORY_EMPLOYEE,
        name: 'Employee',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: CATEGORY_PAYROLL_RUN,
        name: 'Payroll Run',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: CATEGORY_LOAN,
        name: 'Loan',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: CATEGORY_APPROVALS,
        name: 'Approvals',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: CATEGORY_SETTINGS,
        name: 'Settings',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: CATEGORY_PREFERENCES,
        name: 'Preferences',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: CATEGORY_REPORT,
        name: 'Report',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: CATEGORY_DOCUMENTS,
        name: 'Documents',
        createdAt: new Date(),
        updatedAt: new Date()
      },
    ]);

    // Permissions
    await queryInterface.bulkInsert('Permissions', [
      // === EMPLOYEE CATEGORY ===
      // 1. Basic And Personal Details
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Basic And Personal Details',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Basic And Personal Details',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Basic And Personal Details',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Basic And Personal Details',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // 2. Salary Details
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Salary Details',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Salary Details',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Salary Details',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // 3. Payment Information
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Payment Information',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Payment Information',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Payment Information',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // 4. Salary Revision
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Salary Revision',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Salary Revision',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Salary Revision',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // 5. Leave
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Leave',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Leave',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Leave',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Delete',
        path: 'Leave',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Leave',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // 6. Attendance
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Attendance',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Attendance',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Delete',
        path: 'Attendance',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Attendance',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // 7. Loan Summary
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Loan Summary',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Loan Summary',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // 8. Reimbursement Summary
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Reimbursement Summary',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Reimbursement Summary',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // 9. Payslips
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Payslips',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // 10. Employee Organisation
      {
        uuid: uuidv4(),
        name: 'Delete',
        path: 'Employee Organisation',
        categoryUuid: CATEGORY_EMPLOYEE,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // === PAYROLL RUN CATEGORY ===
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Payroll Run',
        categoryUuid: CATEGORY_PAYROLL_RUN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Payroll Run',
        categoryUuid: CATEGORY_PAYROLL_RUN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Payroll Run',
        categoryUuid: CATEGORY_PAYROLL_RUN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Pay',
        path: 'Payroll Run',
        categoryUuid: CATEGORY_PAYROLL_RUN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Payroll Run',
        categoryUuid: CATEGORY_PAYROLL_RUN,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // === LOAN CATEGORY ===
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Loan',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Loan',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Loan',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Record Disbursement',
        path: 'Loan',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Loan',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      // Advance Salary
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Advance Salary',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Advance Salary',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Advance Salary',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Record Disbursement',
        path: 'Advance Salary',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Advance Salary',
        categoryUuid: CATEGORY_LOAN,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // === APPROVALS CATEGORY ===
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Reimbursements',
        categoryUuid: CATEGORY_APPROVALS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Create',
        path: 'Reimbursements',
        categoryUuid: CATEGORY_APPROVALS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Reimbursements',
        categoryUuid: CATEGORY_APPROVALS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Reimbursements',
        categoryUuid: CATEGORY_APPROVALS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Approve',
        path: 'Leave Requests',
        categoryUuid: CATEGORY_APPROVALS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Approve',
        path: 'Attendance Regularization Requests',
        categoryUuid: CATEGORY_APPROVALS,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // === SETTINGS CATEGORY ===
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Organization Profile',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Provide Access Protected',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Taxes',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Pay Schedule',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Work Location',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Salary Templates',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Holidays',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Leave',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Manage Users',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Salary and Statutory Components',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Designation',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Department',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Attendance',
        categoryUuid: CATEGORY_SETTINGS,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // === PREFERENCES CATEGORY ===
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Reimbursement And FBP Settings',
        categoryUuid: CATEGORY_PREFERENCES,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // === REPORT CATEGORY ===
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Loan Reports',
        categoryUuid: CATEGORY_REPORT,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Payroll Reports',
        categoryUuid: CATEGORY_REPORT,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Leave Reports',
        categoryUuid: CATEGORY_REPORT,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Deduction Reports',
        categoryUuid: CATEGORY_REPORT,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Statutory Reports',
        categoryUuid: CATEGORY_REPORT,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Attendance Reports',
        categoryUuid: CATEGORY_REPORT,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Full Access',
        path: 'Tax Reports',
        categoryUuid: CATEGORY_REPORT,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // === DOCUMENTS CATEGORY ===
      {
        uuid: uuidv4(),
        name: 'Delete',
        path: 'Document',
        categoryUuid: CATEGORY_DOCUMENTS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Edit',
        path: 'Document',
        categoryUuid: CATEGORY_DOCUMENTS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'View',
        path: 'Document',
        categoryUuid: CATEGORY_DOCUMENTS,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        uuid: uuidv4(),
        name: 'Upload',
        path: 'Document',
        categoryUuid: CATEGORY_DOCUMENTS,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Permissions', null, {});
    await queryInterface.bulkDelete('CategoryPermissions', null, {});
  }
};
