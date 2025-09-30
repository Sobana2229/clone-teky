import { useEffect, useState } from "react";
import { CaretDownIcon, Eye, Download } from "@phosphor-icons/react";
import employeePortalStoreManagements from "../../../../store/tdPayroll/employeePortal";
import dayjs from "dayjs";

function PayslipEmployeePortal() {
    const { 
        getPayslipEmployee, 
        dataPayslipEmployee,
        loading,
        error
    } = employeePortalStoreManagements();

    const generateYears = () => {
        const currentYear = dayjs().year();
        const years = [];
        for (let i = 0; i < 5; i++) {
            years.push(currentYear - i);
        }
        
        return years;
    };

    const years = generateYears();
    const [selectedYear, setSelectedYear] = useState(years[0]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [hoveredRow, setHoveredRow] = useState(null);
    const [hoveredColumn, setHoveredColumn] = useState(null);

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        getPayslipEmployee(access_token, selectedYear);
    }, [selectedYear]);

    const handleYearChange = (year) => {
        setSelectedYear(year);
        setIsDropdownOpen(false);
        const access_token = localStorage.getItem("accessToken");
        getPayslipEmployee(access_token, year);
    };

    const formatCurrency = (amount) => {
        return `₹${amount.toLocaleString('id-ID')}`;
    };

    const generatePayslipData = () => {
        if (!dataPayslipEmployee) return [];
        if (dataPayslipEmployee.historicalPayslips && dataPayslipEmployee.historicalPayslips.length > 0) {
            return dataPayslipEmployee.historicalPayslips.map(payslip => ({
                month: dayjs(payslip.monthDate).format('MMMM YYYY'),
                grossPay: payslip.grossPay,
                reimbursements: payslip.reimbursements,
                deductions: payslip.deductions,
                takeHome: payslip.netPay,
                hasPayslip: payslip.hasPayslip,
                hasTaxWorksheet: payslip.hasTaxWorksheet,
                payrunUuid: payslip.payrunUuid,
                payrunStatus: payslip.payrunStatus
            }));
        }
        
        if (dataPayslipEmployee.employee) {
            return [{
                month: dayjs().format('MMMM YYYY'),
                grossPay: dataPayslipEmployee.employee.grossPay,
                reimbursements: dataPayslipEmployee.employee.reimbursements,
                deductions: dataPayslipEmployee.employee.deductions,
                takeHome: dataPayslipEmployee.employee.netPay,
                hasPayslip: true,
                hasTaxWorksheet: dataPayslipEmployee.employee.taxes !== undefined
            }];
        }
        return [];
    };

    const payslipData = generatePayslipData();
    
    const handleViewPayslip = (monthData) => {
        console.log('View payslip for:', monthData);
    };

    const handleViewTaxWorksheet = (monthData) => {
        console.log('View tax worksheet for:', monthData);
    };

    if (loading) {
        return (
            <div className="w-full h-full bg-white flex items-center justify-center">
                <div className="text-gray-500">Loading payslip data...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full h-full bg-white flex items-center justify-center">
                <div className="text-red-500">Error loading payslip data: {error}</div>
            </div>
        );
    }

    return (
        <div className="w-full h-[890px] overflow-y-auto">
            <div className="p-6">
                {/* Header with Year Dropdown */}
                <div className="mb-6">
                    <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-blue-600">▼</span>
                        <span className="text-sm text-gray-600">Year :</span>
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
                                <div className="absolute top-full left-0 mt-1 w-24 bg-white border border-gray-200 rounded-md shadow-lg z-10">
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
                                    <tr 
                                        key={index} 
                                        className="hover:bg-gray-50"
                                        onMouseEnter={() => setHoveredRow(index)}
                                        onMouseLeave={() => {
                                            setHoveredRow(null);
                                            setHoveredColumn(null);
                                        }}
                                    >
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
                                        {/* Payslips Column */}
                                        <td 
                                            className="px-6 py-4 whitespace-nowrap text-sm"
                                            onMouseEnter={() => setHoveredColumn('payslip')}
                                            onMouseLeave={() => setHoveredColumn(null)}
                                        >
                                            {row.hasPayslip ? (
                                                <button 
                                                    onClick={() => handleViewPayslip(row)}
                                                    className="text-blue-600 hover:text-blue-800 flex items-center space-x-1 transition-all duration-200"
                                                >
                                                    <Eye size={16} />
                                                    <span>View</span>
                                                    {hoveredRow === index && hoveredColumn === 'payslip' && (
                                                        <Download size={16} className="ml-1" />
                                                    )}
                                                </button>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        {/* Tax Worksheet Column */}
                                        <td 
                                            className="px-6 py-4 whitespace-nowrap text-sm"
                                            onMouseEnter={() => setHoveredColumn('tax')}
                                            onMouseLeave={() => setHoveredColumn(null)}
                                        >
                                            {row.hasTaxWorksheet ? (
                                                <button 
                                                    onClick={() => handleViewTaxWorksheet(row)}
                                                    className="text-blue-600 hover:text-blue-800 flex items-center space-x-1 transition-all duration-200"
                                                >
                                                    <Eye size={16} />
                                                    <span>View</span>
                                                    {hoveredRow === index && hoveredColumn === 'tax' && (
                                                        <Download size={16} className="ml-1" />
                                                    )}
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
                                <p className="text-sm mt-1">No payslip data available for the selected year.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default PayslipEmployeePortal;