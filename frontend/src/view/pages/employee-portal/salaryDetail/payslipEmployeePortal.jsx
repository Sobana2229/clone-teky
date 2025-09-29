import { useState } from "react";
import { CaretDownIcon, Eye } from "@phosphor-icons/react";

function PayslipEmployeePortal() {
    const [selectedYear, setSelectedYear] = useState("2025 - 26");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const financialYears = [
        "2025 - 26",
        "2024 - 25", 
        "2023 - 24",
        "2022 - 23"
    ];

    const payslipData = [
        {
            month: "July 2025",
            grossPay: 86675.00,
            reimbursements: 0.00,
            deductions: 9000.00,
            takeHome: 77675.00,
            hasPayslip: true,
            hasTaxWorksheet: true
        },
        {
            month: "June 2025",
            grossPay: 86675.00,
            reimbursements: 0.00,
            deductions: 6000.00,
            takeHome: 80675.00,
            hasPayslip: true,
            hasTaxWorksheet: true
        },
        {
            month: "May 2025",
            grossPay: 86675.00,
            reimbursements: 0.00,
            deductions: 6000.00,
            takeHome: 80675.00,
            hasPayslip: true,
            hasTaxWorksheet: true
        },
        {
            month: "April 2025",
            grossPay: 86675.00,
            reimbursements: 0.00,
            deductions: 6000.00,
            takeHome: 80675.00,
            hasPayslip: true,
            hasTaxWorksheet: true
        }
    ];

    const formatCurrency = (amount) => {
        return `₹${amount.toLocaleString()}`;
    };

    return (
        <div className="w-full h-full bg-gray-50 overflow-y-auto">
            <div className="max-w-7xl mx-auto p-6">
                {/* Header with Financial Year Dropdown */}
                <div className="mb-6">
                    <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-blue-600">▼</span>
                        <span className="text-sm text-gray-600">Financial Year :</span>
                        <div className="relative">
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className="flex items-center space-x-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                            >
                                <span>{selectedYear}</span>
                                <CaretDownIcon 
                                    size={16} 
                                    className={`transition-transform duration-200 ${
                                        isDropdownOpen ? 'rotate-180' : ''
                                    }`}
                                />
                            </button>

                            {isDropdownOpen && (
                                <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                                    <div className="py-1">
                                        {financialYears.map((year) => (
                                            <button
                                                key={year}
                                                onClick={() => {
                                                    setSelectedYear(year);
                                                    setIsDropdownOpen(false);
                                                }}
                                                className={`block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 ${
                                                    selectedYear === year 
                                                        ? 'bg-blue-50 text-blue-600' 
                                                        : 'text-gray-700'
                                                }`}
                                            >
                                                {year}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Payslip Table */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Month
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Gross Pay
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Reimbursements
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Deductions
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Take Home
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Payslips
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tax Worksheet
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {payslipData.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {row.month}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {formatCurrency(row.grossPay)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {formatCurrency(row.reimbursements)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {formatCurrency(row.deductions)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                            {formatCurrency(row.takeHome)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {row.hasPayslip ? (
                                                <button className="text-blue-600 hover:text-blue-800 flex items-center space-x-1">
                                                    <Eye size={16} />
                                                    <span>View</span>
                                                </button>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {row.hasTaxWorksheet ? (
                                                <button className="text-blue-600 hover:text-blue-800 flex items-center space-x-1">
                                                    <Eye size={16} />
                                                    <span>View</span>
                                                </button>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Empty State if no data */}
                    {payslipData.length === 0 && (
                        <div className="text-center py-12">
                            <div className="text-gray-500">
                                <p className="text-lg font-medium">No payslips found</p>
                                <p className="text-sm mt-1">No payslip data available for the selected financial year.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default PayslipEmployeePortal;