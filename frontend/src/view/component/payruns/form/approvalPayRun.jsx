import React, { useState } from 'react';

function ApprovalPayRun({ setShowForm, isRecordPayment }) {
  const [postJournalEntries, setPostJournalEntries] = useState(false);
  const [paymentDate, setPaymentDate] = useState('01/09/2025');
  const [paidThroughAccount, setPaidThroughAccount] = useState('Zoho Payroll - Bank Account');
  const [sendPayslipNotification, setSendPayslipNotification] = useState(true);

  const handleSubmitAndApprove = () => {
    if (isRecordPayment) {
      console.log('Recording payment with:', {
        paymentDate,
        paidThroughAccount,
        sendPayslipNotification
      });
    } else {
      console.log('Payroll approved with post journal entries:', postJournalEntries);
    }
    setShowForm(false);
  };

  const handleCancel = () => {
    setShowForm(false);
  };

  return (
    <div className="w-full h-full flex-col flex items-start justify-start relative px-5 pb-5 space-y-6">
      {!isRecordPayment ? (
        <>
          {/* Warning Section */}
          <div className="w-full">
            <p className="text-sm text-gray-700 mb-3">
              On approving this payroll, your employees will not be able to,
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm text-gray-700 ml-4">
              <li>Raise any Reimbursement claims for this month</li>
              <li>Declare or update the IT or POI declaration for this month</li>
            </ul>
          </div>

          {/* Post Journal Entries Section */}
          <div className="w-full bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="postJournalEntries"
                checked={postJournalEntries}
                onChange={(e) => setPostJournalEntries(e.target.checked)}
                className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <div>
                <label htmlFor="postJournalEntries" className="text-sm font-medium text-gray-900 cursor-pointer">
                  Post Journal Entries
                </label>
                <p className="text-sm text-gray-600 mt-1">
                  Once you mark this option, journal entries will be posted in Zoho Books.
                </p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="w-full space-y-6">
          {/* Header Message */}
          <div className="w-full">
            <p className="text-sm text-gray-700 mb-6">
              Based on your preferences, payments will be recorded and payslip notifications will be sent accordingly.
            </p>
          </div>

          {/* Payment Date */}
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Date
              <span className="inline-block w-4 h-4 ml-1">
                <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="dd/mm/yyyy"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Paid Through Account */}
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Paid Through Account
            </label>
            <select
              value={paidThroughAccount}
              onChange={(e) => setPaidThroughAccount(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value="Zoho Payroll - Bank Account">Zoho Payroll - Bank Account</option>
              <option value="Cash Account">Cash Account</option>
              <option value="Other Bank Account">Other Bank Account</option>
            </select>
          </div>

          {/* Payment Mode Section */}
          <div className="w-full">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-medium text-gray-700">Payment Mode</span>
              <span className="text-sm font-medium text-gray-700">Employees</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-sm text-gray-600">Cash</span>
              <span className="text-sm text-gray-600">2</span>
            </div>
          </div>

          {/* Send Payslip Notification */}
          <div className="w-full">
            <div className="flex items-start space-x-3 mb-3">
              <input
                type="checkbox"
                id="sendPayslipNotification"
                checked={sendPayslipNotification}
                onChange={(e) => setSendPayslipNotification(e.target.checked)}
                className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <div>
                <label htmlFor="sendPayslipNotification" className="text-sm font-medium text-gray-900 cursor-pointer flex items-center">
                  Send payslip notification to all employees
                  <span className="inline-block w-4 h-4 ml-1">
                    <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </span>
                </label>
                <p className="text-sm text-gray-600 mt-1">
                  The email sent to employees will contain a link that redirects them to the portal to view the payslips. For those without portal access, payslips will be available for download directly from the email.
                </p>
              </div>
            </div>
            
            {/* Warning Message */}
            <div className="flex items-start space-x-3 bg-orange-50 border-l-4 border-orange-400 p-3 rounded">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-sm text-orange-800">
                Regardless of whether you choose to send payslip notification email or not, the payslip will be displayed in the Portal once you record the payment.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="w-full flex space-x-3 pt-4 border-t">
        <button
          onClick={handleSubmitAndApprove}
          className={`px-6 py-2 text-white font-medium rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            isRecordPayment 
              ? 'bg-red-500 hover:bg-red-600 focus:ring-red-500' 
              : 'bg-blue-500 hover:bg-blue-600 focus:ring-blue-500'
          }`}
        >
          {isRecordPayment ? 'Confirm' : 'Submit and Approve'}
        </button>
        <button
          onClick={handleCancel}
          className="px-6 py-2 bg-white hover:bg-gray-50 text-gray-700 font-medium border border-gray-300 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default ApprovalPayRun;
