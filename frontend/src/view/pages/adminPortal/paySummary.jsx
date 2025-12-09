import { useState, useEffect } from "react";
import { Calendar } from "@phosphor-icons/react";
import dayjs from "dayjs";
import YearPicker from "../../component/reports/YearPicker";

function PaySummary() {
  // Year picker state
  const [selectedYear, setSelectedYear] = useState(dayjs().year());

  // Mock data - replace with actual API call
  const [reportData, setReportData] = useState({
    organizationName: "Emaar 4",
    startDate: "01/04/2025",
    endDate: "31/03/2025",
    employees: [
      {
        id: "TEK234",
        name: "Ijlal Alim",
        grossPay: 520050.0,
        benefits: 36000.0,
        donations: 0.0,
        deductions: 3000.0,
        taxes: 1250.0,
        reimbursements: 0.0,
        netPay: 479800.0,
      },
      {
        id: "TEK232",
        name: "Mubeen",
        grossPay: 413550.0,
        benefits: 28800.0,
        donations: 2000.0,
        deductions: 7500.0,
        taxes: 1250.0,
        reimbursements: 0.0,
        netPay: 374000.0,
      },
      {
        id: "7564646",
        name: "Vabik",
        grossPay: 624700.0,
        benefits: 40000.0,
        donations: 0.0,
        deductions: 11000.0,
        taxes: 44205.0,
        reimbursements: 0.0,
        netPay: 529495.0,
      },
      {
        id: "46575654",
        name: "Vabik",
        grossPay: 304.0,
        benefits: 28.0,
        donations: 0.0,
        deductions: 0.0,
        taxes: 0.0,
        reimbursements: 0.0,
        netPay: 276.0,
      },
    ],
  });

  useEffect(() => {
    // TODO: Fetch data from API based on selectedYear
    // const fetchReportData = async () => {
    //   const access_token = localStorage.getItem("accessToken");
    //   // API call here with selectedYear
    // };
    // fetchReportData();
  }, [selectedYear]);

  const handleYearSelect = (year) => {
    setSelectedYear(year);
  };

  const formatYearDisplay = (year) => {
    if (!year) return "Select Year";
    const currentYear = dayjs().year();
    const prevYear = currentYear - 1;

    if (year === prevYear) {
      return "Previous Year";
    }
    if (year === currentYear) {
      return "This Year";
    }
    return year.toString();
  };

  const formatCurrency = (value) => {
    if (!value && value !== 0) return "$0.00";
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    return `$${numValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Calculate totals
  const totals = reportData.employees.reduce(
    (acc, employee) => ({
      grossPay: acc.grossPay + employee.grossPay,
      benefits: acc.benefits + employee.benefits,
      donations: acc.donations + employee.donations,
      deductions: acc.deductions + employee.deductions,
      taxes: acc.taxes + employee.taxes,
      reimbursements: acc.reimbursements + employee.reimbursements,
      netPay: acc.netPay + employee.netPay,
    }),
    {
      grossPay: 0,
      benefits: 0,
      donations: 0,
      deductions: 0,
      taxes: 0,
      reimbursements: 0,
      netPay: 0,
    }
  );

  return (
    <div className="w-full h-full bg-[#F9FAFB] flex flex-col overflow-hidden">
      {/* Sticky Top Bar */}
      <div className="flex-shrink-0 sticky top-0 z-20 bg-[#F9FAFB]">
        <div className="w-full flex items-center justify-between h-16 px-6 border-b border-[#E5E7EB] bg-white">
          <h1 className="text-xl font-medium text-[#111827]">Reports</h1>
          <div className="flex items-center gap-2 relative z-30">
            <div className="flex items-center gap-2 px-3 py-2 border border-[#E5E7EB] rounded-md bg-white">
              <Calendar size={16} className="text-[#6B7280]" />
              <YearPicker
                selectedYear={selectedYear}
                onYearSelect={handleYearSelect}
                formatYearDisplay={formatYearDisplay}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto flex flex-col">
        <div className="w-full p-6 flex-1 flex">
          <div className="w-full flex-1 flex flex-col items-start justify-start bg-white rounded-xl overflow-hidden min-h-[calc(100vh-10rem)]">
            {/* Title Section */}
            <div className="w-full p-6 pb-6 flex-shrink-0">
              <div className="text-center mb-6">
                <h2 className="text-lg font-regular text-[#374151] mb-2">
                  {reportData.organizationName}
                </h2>
                <h3 className="text-xl font-regular text-[#1F2937] mb-2">
                  Pay Summary
                </h3>
                <p className="text-sm font-regular text-[#4B5563]">
                  {reportData.startDate} to {reportData.endDate}
                </p>
              </div>
            </div>

            {/* Table - Full Width */}
            <div className="w-full overflow-x-auto overflow-y-auto flex-1 flex flex-col">
              <table className="w-full">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#F5FAFF] border-t border-[#E5E7EB]">
                    <th className="pl-8 pr-2 py-4 text-left text-sm font-medium text-[#4A9EFF] whitespace-nowrap">
                      ID
                    </th>
                    <th className="pl-2 pr-8 py-4 text-left text-sm font-medium text-[#4A9EFF] whitespace-nowrap">
                      NAME
                    </th>
                    <th className="pl-2 pr-8 py-4 text-right text-sm font-medium text-[#4A9EFF] whitespace-nowrap">
                      GROSS PAY
                    </th>
                    <th className="pl-2 pr-8 py-4 text-right text-sm font-medium text-[#4A9EFF] whitespace-nowrap">
                      BENEFITS
                    </th>
                    <th className="pl-2 pr-8 py-4 text-right text-sm font-medium text-[#4A9EFF] whitespace-nowrap">
                      DONATIONS
                    </th>
                    <th className="pl-2 pr-8 py-4 text-right text-sm font-medium text-[#4A9EFF] whitespace-nowrap">
                      DEDUCTIONS
                    </th>
                    <th className="pl-2 pr-8 py-4 text-right text-sm font-medium text-[#4A9EFF] whitespace-nowrap">
                      TAXES
                    </th>
                    <th className="pl-2 pr-8 py-4 text-right text-sm font-medium text-[#4A9EFF] whitespace-nowrap">
                      REIMBURSEMENTS
                    </th>
                    <th className="pl-2 pr-8 py-4 text-right text-sm font-medium text-[#4A9EFF] whitespace-nowrap">
                      NET PAY
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.employees.map((employee, index) => (
                    <tr
                      key={employee.id || index}
                      className="bg-white transition-colors hover:bg-[#F9FAFB]"
                    >
                      <td className="pl-8 pr-2 py-3 text-[16px] text-left text-[#374151] border-b border-[#E5E7EB]">
                        {employee.id}
                      </td>
                      <td className="pl-2 pr-8 py-3 text-[16px] text-left text-[#374151] border-b border-[#E5E7EB]">
                        {employee.name}
                      </td>
                      <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#4A9EFF] font-medium border-b border-[#E5E7EB]">
                        {formatCurrency(employee.grossPay)}
                      </td>
                      <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                        {formatCurrency(employee.benefits)}
                      </td>
                      <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                        {formatCurrency(employee.donations)}
                      </td>
                      <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                        {formatCurrency(employee.deductions)}
                      </td>
                      <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                        {formatCurrency(employee.taxes)}
                      </td>
                      <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                        {formatCurrency(employee.reimbursements)}
                      </td>
                      <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                        {formatCurrency(employee.netPay)}
                      </td>
                    </tr>
                  ))}
                  {/* Total Row */}
                  <tr className="bg-white">
                    <td className="pl-8 pr-2 py-3 text-[16px] text-left text-[#374151] font-medium border-b border-[#E5E7EB]">
                      Total
                    </td>
                    <td className="pl-2 pr-8 py-3 text-[16px] text-left text-[#374151] border-b border-[#E5E7EB]"></td>
                    <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#4A9EFF] font-medium border-b border-[#E5E7EB]">
                      {formatCurrency(totals.grossPay)}
                    </td>
                    <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                      {formatCurrency(totals.benefits)}
                    </td>
                    <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                      {formatCurrency(totals.donations)}
                    </td>
                    <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                      {formatCurrency(totals.deductions)}
                    </td>
                    <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                      {formatCurrency(totals.taxes)}
                    </td>
                    <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                      {formatCurrency(totals.reimbursements)}
                    </td>
                    <td className="pl-2 pr-8 py-3 text-[16px] text-right text-[#374151] border-b border-[#E5E7EB]">
                      {formatCurrency(totals.netPay)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaySummary;
