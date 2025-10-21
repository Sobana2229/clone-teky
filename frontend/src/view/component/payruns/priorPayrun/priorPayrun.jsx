function PriorPayrun() {
  return (
    <div className="w-full h-full pt-12 px-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-semibold">Prior Payroll</h1>
        <button className="text-blue-600 hover:underline">Disable Prior Payroll</button>
        <button className="ml-4 font-bold text-xl">×</button>
      </div>
      <p className="mb-6">
        Since you've already paid employees during the current fiscal year, you need to input all employees' YTD earnings and tax deducted information on monthly basis before running your payroll. This will ensure accurate calculation of taxes.
      </p>
      <div className="border border-gray-300 rounded p-6 mb-6">
        <p className="mb-4 font-semibold text-gray-700">The following data of your past payroll are required:</p>
        <div className="grid grid-cols-2 gap-4 text-gray-700">
          <ul className="list-disc list-inside space-y-1">
            <li>Basic</li>
            <li>HRA</li>
            <li>Other Earnings</li>
            <li>Allowances</li>
            <li>Statutory Components</li>
            <li>Deductions</li>
          </ul>
          <ul className="list-disc list-inside space-y-1">
            <li>Loans</li>
            <li>LOP Days</li>
            <li>Income Tax</li>
            <li>Reimbursements</li>
            <li>Arrears</li>
          </ul>
        </div>
        <hr className="my-4" />
        <p className="text-sm text-gray-500 mb-2">You need to enter these details for each of the following payroll periods</p>
        <div className="flex flex-wrap gap-4 text-gray-700 font-medium">
          <span className="cursor-pointer hover:text-blue-600">April, 2025</span>
          <span className="cursor-pointer hover:text-blue-600">May, 2025</span>
          <span className="cursor-pointer hover:text-blue-600">June, 2025</span>
          <span className="cursor-pointer hover:text-blue-600">July, 2025</span>
          <span className="cursor-pointer hover:text-blue-600">August, 2025</span>
          <span className="cursor-pointer hover:text-blue-600">September, 2025</span>
        </div>
      </div>
      <div className="flex gap-4">
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Set up Prior Payroll</button>
        <button className="border border-gray-400 px-4 py-2 rounded hover:bg-gray-100">Skip for Now</button>
      </div>
    </div>
  );
}

export default PriorPayrun;
