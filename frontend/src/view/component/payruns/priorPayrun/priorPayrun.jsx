import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import payrunStoreManagements from "../../../../store/tdPayroll/payrun";

function PriorPayrun({ handleBack, setShowPrior }) {
  const { getPayrunData, firstPayrunData } = payrunStoreManagements();
  const [periods, setPeriods] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!firstPayrunData) {
      getPayrunData(token, {}, "first-payroll");
    }
  }, [firstPayrunData]);

  useEffect(() => {
    // Tentukan tanggal mulai dan akhir
    const end = firstPayrunData
      ? dayjs(firstPayrunData.paymentDate)
      : dayjs();
    const start = dayjs(end).month() < 3
      ? dayjs(end).year(end.year() - 1).month(3).date(1) // April tahun lalu
      : dayjs(end).month(3).date(1); // April tahun ini

    const list = [];
    let cursor = dayjs(end);
    while (cursor.isAfter(start) || cursor.isSame(start, "month")) {
      list.push(cursor.format("MMMM, YYYY"));
      cursor = cursor.subtract(1, "month");
    }
    setPeriods(list.reverse()); // dari April ke akhir
  }, [firstPayrunData]);

  return (
    <div className="w-full h-full pt-12 px-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-semibold">Prior Payroll</h1>
        <div className="flex items-center space-x-4">
          <button
            className="text-blue-600 hover:underline border-r pr-4"
            onClick={() => setShowPrior(false)}
          >
            Disable Prior Payroll
          </button>
          <button
            className="w-7 h-7 font-bold text-xl pb-1 bg-gray-100 rounded-full flex items-center justify-center"
            onClick={() => setShowPrior(false)}
          >
            ×
          </button>
        </div>
      </div>

      <p className="mb-6">
        Since you've already paid employees during the current fiscal year, you need to input all employees' YTD
        earnings and tax deducted information on monthly basis before running your payroll. This will ensure
        accurate calculation of taxes.
      </p>

      <div className="border border-gray-300 rounded p-6 mb-6">
        <p className="mb-4 font-semibold text-gray-700">
          The following data of your past payroll are required:
        </p>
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
            <li>Reimbursements</li>
          </ul>
        </div>
        <hr className="my-4" />
        <p className="text-sm text-gray-500 mb-2">
          You need to enter these details for each of the following payroll periods
        </p>
        <div className="flex flex-wrap gap-4 text-gray-700 font-medium">
          {periods.map(period => (
            <span
              key={period}
              className="cursor-pointer hover:text-blue-600 border-r pe-2"
            >
              {period}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleBack}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Set up Prior Payroll
        </button>
        <button
          onClick={() => setShowPrior(false)}
          className="border border-gray-400 px-4 py-2 rounded hover:bg-gray-100"
        >
          Skip for Now
        </button>
      </div>
    </div>
  );
}

export default PriorPayrun;