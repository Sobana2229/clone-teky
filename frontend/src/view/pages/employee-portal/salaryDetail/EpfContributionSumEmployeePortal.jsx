import { useState } from "react";
import { CaretDownIcon, Download, ArrowsClockwise } from "@phosphor-icons/react";

function EpfContributionSumEmployeePortal() {
    const [selectedYear, setSelectedYear] = useState("2025 - 26");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    const financialYears = [
        "2025 - 26",
        "2024 - 25", 
        "2023 - 24",
        "2022 - 23"
    ];

    // Summary data
    const summaryData = {
        totalContribution: 48000.00,
        totalEmployerContribution: 24000.00,
        yourTotalContribution: 24000.00
    };

    // Statutory details
    const statutoryDetails = {
        pfAccountNumber: "-",
        uan: "-"
    };

    // Monthly contribution data
    const monthlyData = [
        {
            month: "Apr 2025",
            pfWages: 50000.00,
            yourContribution: { epf: 6000.00, vpf: 0.00 },
            employerContribution: { epf: 1429.00, eps: 4571.00 },
            totalContribution: 12000.00
        },
        {
            month: "May 2025", 
            pfWages: 50000.00,
            yourContribution: { epf: 6000.00, vpf: 0.00 },
            employerContribution: { epf: 1429.00, eps: 4571.00 },
            totalContribution: 12000.00
        },
        {
            month: "Jun 2025",
            pfWages: 50000.00,
            yourContribution: { epf: 6000.00, vpf: 0.00 },
            employerContribution: { epf: 1429.00, eps: 4571.00 },
            totalContribution: 12000.00
        },
        {
            month: "Jul 2025",
            pfWages: 50000.00,
            yourContribution: { epf: 6000.00, vpf: 0.00 },
            employerContribution: { epf: 1429.00, eps: 4571.00 },
            totalContribution: 12000.00
        }
    ];

    const totals = {
        pfWages: 200000.00,
        yourContribution: { epf: 24000.00, vpf: 0.00 },
        employerContribution: { epf: 5716.00, eps: 18284.00 },
        totalContribution: 48000.00
    };

    const formatCurrency = (amount) => {
        return `₹${amount.toLocaleString()}`;
    };

    const handleExportPDF = () => {
        console.log("Exporting EPF Contribution Summary as PDF");
    };

    return (
        <div className="w-full h-full bg-gray-50 overflow-y-auto">
            <div className="max-w-7xl mx-auto p-6">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4">
                        <h1 className="text-xl font-semibold text-gray-900">EPF Contribution Summary</h1>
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

                    <button
                        onClick={handleExportPDF}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
                    >
                        <Download size={16} />
                        <span>Export PDF</span>
                    </button>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {/* Total Contribution */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <ArrowsClockwise size={16} className="text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Total Contribution</p>
                            </div>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                            {formatCurrency(summaryData.totalContribution)}
                        </div>
                    </div>

                    {/* Total Employer Contribution */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div>
                            <p className="text-sm text-gray-600 mb-2">Total Employer Contribution</p>
                            <div className="text-xl font-semibold text-gray-900">
                                {formatCurrency(summaryData.totalEmployerContribution)}
                            </div>
                        </div>
                    </div>

                    {/* Your Total Contribution */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div>
                            <p className="text-sm text-gray-600 mb-2">Your Total Contribution</p>
                            <div className="text-xl font-semibold text-gray-900">
                                {formatCurrency(summaryData.yourTotalContribution)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Statutory Details */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <h3 className="text-sm font-medium text-gray-700 mb-4 uppercase tracking-wider">
                        Statutory Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-sm text-gray-600">PF Account Number</span>
                            <span className="text-sm text-gray-900">{statutoryDetails.pfAccountNumber}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-sm text-gray-600">UAN</span>
                            <span className="text-sm text-gray-900">{statutoryDetails.uan}</span>
                        </div>
                    </div>
                </div>

                {/* Monthly Contribution Table */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900">Monthly Contribution Breakdown</h3>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Month
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        PF Wages
                                    </th>
                                    <th scope="col" colSpan={2} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-x border-gray-200">
                                        Your Contribution
                                    </th>
                                    <th scope="col" colSpan={2} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-x border-gray-200">
                                        Employer Contribution
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Total Contribution
                                    </th>
                                </tr>
                                <tr className="bg-gray-50">
                                    <th scope="col" className="px-6 py-2"></th>
                                    <th scope="col" className="px-6 py-2"></th>
                                    <th scope="col" className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                                        EPF
                                    </th>
                                    <th scope="col" className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase border-r border-gray-200">
                                        VPF
                                    </th>
                                    <th scope="col" className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase">
                                        EPF
                                    </th>
                                    <th scope="col" className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase border-r border-gray-200">
                                        EPS
                                    </th>
                                    <th scope="col" className="px-6 py-2"></th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {monthlyData.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {row.month}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                                            {formatCurrency(row.pfWages)}
                                        </td>
                                        <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                                            {formatCurrency(row.yourContribution.epf)}
                                        </td>
                                        <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900 text-center border-r border-gray-200">
                                            {formatCurrency(row.yourContribution.vpf)}
                                        </td>
                                        <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                                            {formatCurrency(row.employerContribution.epf)}
                                        </td>
                                        <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900 text-center border-r border-gray-200">
                                            {formatCurrency(row.employerContribution.eps)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-center">
                                            {formatCurrency(row.totalContribution)}
                                        </td>
                                    </tr>
                                ))}
                                
                                {/* Total Row */}
                                <tr className="bg-blue-50 border-t-2 border-blue-200">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                        Total
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-center">
                                        {formatCurrency(totals.pfWages)}
                                    </td>
                                    <td className="px-3 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-center">
                                        {formatCurrency(totals.yourContribution.epf)}
                                    </td>
                                    <td className="px-3 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-center border-r border-gray-200">
                                        {formatCurrency(totals.yourContribution.vpf)}
                                    </td>
                                    <td className="px-3 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-center">
                                        {formatCurrency(totals.employerContribution.epf)}
                                    </td>
                                    <td className="px-3 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-center border-r border-gray-200">
                                        {formatCurrency(totals.employerContribution.eps)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-700 text-center">
                                        {formatCurrency(totals.totalContribution)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Additional Info */}
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                            <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                            </div>
                        </div>
                        <div className="flex-1">
                            <p className="text-sm text-blue-800">
                                <strong>Note:</strong> EPF contributions are calculated at 12% of basic salary + DA. 
                                Employer contributes 12% (8.33% to EPF and 3.67% to EPS). 
                                VPF (Voluntary Provident Fund) contributions are additional voluntary contributions by the employee.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default EpfContributionSumEmployeePortal;
