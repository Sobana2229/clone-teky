import { useEffect, useState } from "react";
import { CaretDownIcon, Download, ArrowsClockwise } from "@phosphor-icons/react";
import employeePortalStoreManagements from "../../../../store/tdPayroll/employeePortal";
import dayjs from "dayjs";

function InsuranceSumEmployeePortal() {
    const { 
        getSalaryStructureEmployee, 
        dataEmployeeAnnualEarning,
        loading,
        error
    } = employeePortalStoreManagements();

    // Generate Years
    const generateYears = () => {
        const currentYear = dayjs().year();
        const years = [];
        for (let i = 0; i < 5; i++) {
            years.push(`${currentYear - i} - ${(currentYear - i + 1).toString().slice(-2)}`);
        }
        return years;
    };

    const years = generateYears();
    const [selectedYear, setSelectedYear] = useState(years[0]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        const actualYear = parseInt(selectedYear.split(' - ')[0]);
        getSalaryStructureEmployee(access_token, actualYear);
    }, [selectedYear]);

    const handleYearChange = (year) => {
        setSelectedYear(year);
        setIsDropdownOpen(false);
        const access_token = localStorage.getItem("accessToken");
        const actualYear = parseInt(year.split(' - ')[0]);
        getSalaryStructureEmployee(access_token, actualYear);
    };

    // Helper function untuk menghitung ESI berdasarkan gross wages
    const calculateESIContributions = (grossWages) => {
        const gross = parseFloat(grossWages) || 0;
        
        // ESI ceiling is ₹21,000 per month
        const esiCeiling = 21000;
        const eligibleWages = Math.min(gross, esiCeiling);
        
        // Employee: 0.75% of gross wages
        const employeeContribution = Math.round(eligibleWages * 0.0075);
        
        // Employer: 3.25% of gross wages  
        const employerContribution = Math.round(eligibleWages * 0.0325);
        
        return {
            employee: employeeContribution,
            employer: employerContribution,
            total: employeeContribution + employerContribution,
            eligibleWages: eligibleWages
        };
    };

    // Helper function to get month data by key
    const getMonthDataByKey = (monthKey) => {
        if (dataEmployeeAnnualEarning && Array.isArray(dataEmployeeAnnualEarning)) {
            const monthItem = dataEmployeeAnnualEarning.find(item => item[monthKey]);
            return monthItem ? monthItem[monthKey] : null;
        }
        return null;
    };

    // Calculate gross wages dari salary detail
    const calculateGrossWages = (monthData) => {
        if (!monthData) return 0;
        
        let grossWages = 0;
        
        // Add basic salary
        if (monthData.basicMonthly) {
            grossWages += parseFloat(monthData.basicMonthly);
        }
        
        // Add all allowances
        const allowanceFields = [
            'hraMonthly', 'fixedAllowanceMonthly', 'dearnessAllowanceMonthly',
            'conveyanceAllowanceMonthly', 'transportAllowanceMonthly', 
            'projectAllowanceMonthly', 'foodCouponMonthly', 'shiftAllowanceMonthly'
        ];
        
        allowanceFields.forEach(field => {
            if (monthData[field]) {
                grossWages += parseFloat(monthData[field]);
            }
        });
        
        // Add from SalaryDetailComponents
        if (monthData.SalaryDetailComponents && Array.isArray(monthData.SalaryDetailComponents)) {
            monthData.SalaryDetailComponents.forEach(component => {
                if (component.type !== 'deduction' && parseFloat(component.amount) > 0) {
                    grossWages += parseFloat(component.amount);
                }
            });
        }
        
        return grossWages;
    };

    // Generate monthly contribution data
    const generateMonthlyContributionData = () => {
        const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 
                          'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
        const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                           'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        const actualYear = parseInt(selectedYear.split(' - ')[0]);
        const monthlyData = [];
        
        if (dataEmployeeAnnualEarning && Array.isArray(dataEmployeeAnnualEarning)) {
            monthNames.forEach((monthKey, index) => {
                const monthData = getMonthDataByKey(monthKey);
                
                if (monthData && Object.keys(monthData).length > 0) {
                    const grossWages = calculateGrossWages(monthData);
                    const esiContributions = calculateESIContributions(grossWages);
                    
                    monthlyData.push({
                        month: `${monthLabels[index]} ${actualYear}`,
                        grossWages: grossWages,
                        yourContribution: esiContributions.employee,
                        employerContribution: esiContributions.employer,
                        totalContribution: esiContributions.total
                    });
                }
            });
        }

        // Fallback sample data
        if (monthlyData.length === 0) {
            const sampleMonths = [
                { month: `Apr ${actualYear}`, grossWages: 0 },
                { month: `May ${actualYear}`, grossWages: 0 },
                { month: `Jun ${actualYear}`, grossWages: 0 },
                { month: `Jul ${actualYear}`, grossWages: 0 }
            ];

            return sampleMonths.map(item => {
                const esiContributions = calculateESIContributions(item.grossWages);
                return {
                    month: item.month,
                    grossWages: item.grossWages,
                    yourContribution: esiContributions.employee,
                    employerContribution: esiContributions.employer,
                    totalContribution: esiContributions.total
                };
            });
        }

        return monthlyData;
    };

    // Calculate totals
    const calculateTotalsFromMonthly = (monthlyData) => {
        return monthlyData.reduce((acc, item) => ({
            grossWages: acc.grossWages + item.grossWages,
            yourContribution: acc.yourContribution + item.yourContribution,
            employerContribution: acc.employerContribution + item.employerContribution,
            totalContribution: acc.totalContribution + item.totalContribution
        }), {
            grossWages: 0,
            yourContribution: 0,
            employerContribution: 0,
            totalContribution: 0
        });
    };

    // Generate data
    const monthlyData = generateMonthlyContributionData();
    const totals = calculateTotalsFromMonthly(monthlyData);

    // Summary data
    const summaryData = {
        totalContribution: totals.totalContribution,
        totalEmployerContribution: totals.employerContribution,
        yourTotalContribution: totals.yourContribution
    };

    // Statutory details
    const statutoryDetails = {
        esiNumber: "-" // TODO: ambil dari employee data jika ada
    };

    const formatCurrency = (amount) => {
        return `₹${amount.toFixed(2)}`;
    };

    const handleExportPDF = () => {
        console.log("Exporting Employee State Insurance Summary as PDF");
    };

    if (loading) {
        return (
            <div className="w-full h-full bg-white flex items-center justify-center">
                <div className="text-gray-500">Loading ESI contribution data...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full h-full bg-white flex items-center justify-center">
                <div className="text-red-500">Error loading ESI contribution data: {error}</div>
            </div>
        );
    }

    return (
        <div className="w-full h-full bg-gray-50 overflow-y-auto">
            <div className="max-w-7xl mx-auto p-6">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4">
                        <h1 className="text-xl font-semibold text-gray-900">Employee State Insurance Summary</h1>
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
                                            {years.map((year) => (
                                                <button
                                                    key={year}
                                                    onClick={() => handleYearChange(year)}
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
                            <p className="text-sm text-gray-600 mb-2">Total Employer Contribution : {formatCurrency(summaryData.totalEmployerContribution)}</p>
                        </div>
                    </div>

                    {/* Your Total Contribution */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div>
                            <p className="text-sm text-gray-600 mb-2">Your Total Contribution : {formatCurrency(summaryData.yourTotalContribution)}</p>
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
                            <span className="text-sm text-gray-600">ESI Number</span>
                            <span className="text-sm text-gray-900">{statutoryDetails.esiNumber}</span>
                        </div>
                    </div>
                </div>

                {/* Monthly Contribution Table */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Month
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Gross Wages
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Your Contribution
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Employer Contribution
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Total Contribution
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {monthlyData.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {row.month}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                                            {formatCurrency(row.grossWages)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                                            {formatCurrency(row.yourContribution)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                                            {formatCurrency(row.employerContribution)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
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
                                        {formatCurrency(totals.grossWages)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-center">
                                        {formatCurrency(totals.yourContribution)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-center">
                                        {formatCurrency(totals.employerContribution)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 text-center">
                                        {formatCurrency(totals.totalContribution)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Empty State */}
                    {monthlyData.length === 0 && (
                        <div className="text-center py-12">
                            <div className="text-gray-500">
                                <p className="text-lg font-medium">No ESI contribution data found</p>
                                <p className="text-sm mt-1">No ESI contribution data available for the selected financial year.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default InsuranceSumEmployeePortal;