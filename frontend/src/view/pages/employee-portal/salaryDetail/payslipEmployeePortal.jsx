import { useEffect, useState } from "react";
import employeePortalStoreManagements from "../../../../store/tdPayroll/employeePortal";
import dayjs from "dayjs";
import TableReusable from "../../../component/setting/tableReusable";
import { payslipEmployeePortalHeaders } from "../../../../../data/dummy";
import PayslipEmployeePortalDetail from "../../../component/employeePortal/payslip/payslipEmployeePortalDetail";
import PeriodPicker from "../../../component/employeePortal/PeriodPicker";

function PayslipEmployeePortal({ activeTab, onTabChange }) {
  const { getPayslipEmployee, dataPayslipEmployee, loading, error } =
    employeePortalStoreManagements();

  const [selectedYear, setSelectedYear] = useState(dayjs().year());
  const [selectedPeriod, setSelectedPeriod] = useState(
    dayjs().format("YYYY-MM")
  );
  const [showPayslip, setShowPayslip] = useState(false);
  const [tempData, setTempData] = useState({});

  useEffect(() => {
    const access_token = localStorage.getItem("accessToken");
    getPayslipEmployee(access_token, selectedYear);
  }, [selectedYear]);

  // Convert period (YYYY-MM) to year for API call
  const handlePeriodSelect = (period) => {
    const year = dayjs(period).year();
    setSelectedPeriod(period);
    setSelectedYear(year);
    const access_token = localStorage.getItem("accessToken");
    getPayslipEmployee(access_token, year);
  };

  // Format currency helper
  const formatCurrency = (value) => {
    if (!value && value !== 0) return "$0.00";
    const numValue = parseFloat(value);
    return `$${numValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const generatePayslipData = () => {
    // Return empty array if no data available
    if (!dataPayslipEmployee) {
      return [];
    }

    // Process historical payslips from API
    if (
      dataPayslipEmployee.historicalPayslips &&
      dataPayslipEmployee.historicalPayslips.length > 0
    ) {
      return dataPayslipEmployee.historicalPayslips.map((payslip) => ({
        month: payslip.month || dayjs(payslip.monthDate).format("MMMM YYYY"),
        grossPay: formatCurrency(payslip.grossPay || 0),
        reimbursements: formatCurrency(payslip.reimbursements || 0),
        deductions: formatCurrency(payslip.deductions || 0),
        takeHome: formatCurrency(payslip.netPay || 0),
        hasPayslip: payslip.hasPayslip || false,
        hasTaxWorksheet: payslip.hasTaxWorksheet || false,
        payrunUuid: payslip.payrunUuid,
        payrunStatus: payslip.payrunStatus,
        originalData: payslip, // Keep original data for detail view
      }));
    }

    return [];
  };

  const payslipData = generatePayslipData();

  const handleEdit = (data, type) => {
    setTempData(data);
    setShowPayslip(true);
  };

  const handleCancel = () => {
    setShowPayslip(false);
  };

  // Helper to extract error message from error object
  const getErrorMessage = (errorObj) => {
    if (!errorObj) return "Unknown error";
    if (typeof errorObj === "string") return errorObj;
    if (errorObj.message) return errorObj.message;
    if (errorObj.error) return errorObj.error;
    return "An error occurred while loading payslip data";
  };

  // Show loading/error inside the container, not replace the whole component
  if (loading && !dataPayslipEmployee) {
    return (
      <div className="w-full h-full bg-white flex items-center justify-center">
        <div className="text-gray-500">Loading payslip data...</div>
      </div>
    );
  }

  if (error && !dataPayslipEmployee) {
    return (
      <div className="w-full h-full bg-white flex items-center justify-center">
        <div className="text-red-500">
          Error loading payslip data: {getErrorMessage(error)}
        </div>
      </div>
    );
  }

  // Format financial year for display (from period YYYY-MM)
  const formatFinancialYear = (period) => {
    if (!period) return "";
    const date = dayjs(period);
    const year = date.year();
    const month = date.month() + 1; // month is 0-indexed, so add 1
    return `${year} - ${String(month).padStart(2, "0")}`;
  };

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {!showPayslip && (
        <>
          {/* Content Area */}
          <div className="flex-1 overflow-y-auto flex flex-col">
            {/* Financial Year Selector dengan Border Kecil */}
            <div className="p-6 pb-4">
              <div className="flex items-center gap-2 bg-white border border-[#E5E7EB] rounded-md px-3 py-2 w-fit">
                <span className="inline-flex h-5 w-5 items-center justify-center text-[#9CA3AF]">
                  <svg
                    width="12"
                    height="14"
                    viewBox="0 0 12 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M9.93584 1.3058C7.15906 0.994625 4.34537 0.994625 1.5686 1.3058C1.52467 1.31071 1.48292 1.32704 1.44796 1.35373C1.41301 1.38043 1.38613 1.41637 1.37009 1.45756C1.35405 1.49874 1.3493 1.54368 1.35527 1.58755C1.36123 1.63141 1.3777 1.67286 1.4031 1.70668L3.94376 5.00389C4.85712 6.1719 5.35784 7.6245 5.35782 9.11816V11.2161L6.35782 11.9981V9.1175C6.35797 7.62365 6.85869 6.17084 7.77209 5.00389L10.3128 1.70668C10.3382 1.67286 10.3546 1.63141 10.3606 1.58755C10.3665 1.54368 10.3617 1.49874 10.3456 1.45756C10.3296 1.41637 10.3028 1.38043 10.2678 1.35373C10.2329 1.32704 10.1911 1.31071 10.1472 1.3058H9.93584ZM1.44868 0.244298C4.26052 -0.0787596 7.1116 -0.0787596 9.92344 0.244298C10.9487 0.362047 11.4561 1.60213 10.8031 2.42522L8.26244 5.72242C7.50891 6.68939 7.10782 7.90567 7.10782 9.11816V12.1453C7.10789 12.2459 7.07963 12.3441 7.02616 12.4271C6.9727 12.5102 6.89625 12.5755 6.80782 12.6156C6.7194 12.6557 6.62204 12.6688 6.52783 12.6534C6.43362 12.6381 6.34575 12.5951 6.27782 12.5306L3.90582 10.4751C3.83681 10.4146 3.78261 10.3386 3.74702 10.2521C3.71143 10.1657 3.69553 10.0714 3.70009 9.97739V9.1175C3.70009 7.90467 3.29963 6.68895 2.54642 5.72122L0.00575399 2.42522C-0.647905 1.60213 -0.139238 0.362047 0.886014 0.244298H1.44868Z"
                      fill="#9CA3AF"
                    />
                  </svg>
                </span>
                <span className="text-sm font-medium text-[#6B7280]">
                  Financial Year :
                </span>
                <PeriodPicker
                  selectedPeriod={selectedPeriod}
                  onPeriodSelect={handlePeriodSelect}
                  formatPeriodDisplay={formatFinancialYear}
                />
              </div>
            </div>

            {/* Payslip Table Section Full Width tanpa Border */}
            <div className="bg-white overflow-hidden flex flex-col flex-1 w-full">
              <TableReusable
                dataHeaders={payslipEmployeePortalHeaders}
                dataTable={payslipData}
                tableFor="payslipEmployeePortal"
                handleEdit={handleEdit}
              />
            </div>
          </div>
        </>
      )}

      {/* Payslip detail */}
      {showPayslip && (
        <div className="w-full h-full overflow-y-auto p-6">
          <PayslipEmployeePortalDetail
            data={payslipData}
            monthActive={tempData}
            handleCancel={handleCancel}
          />
        </div>
      )}
    </div>
  );
}

export default PayslipEmployeePortal;
