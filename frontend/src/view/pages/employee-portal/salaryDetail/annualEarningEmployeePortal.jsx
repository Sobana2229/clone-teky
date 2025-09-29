import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { CaretDownIcon, CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

function AnnualEarningEmployeePortal() {
    const [selectedYear, setSelectedYear] = useState("2025 - 26");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    const financialYears = [
        "2025 - 26",
        "2024 - 25", 
        "2023 - 24",
        "2022 - 23"
    ];

    // Data untuk line chart (monthly progression)
    const chartData = [
        { month: 'Apr 2025', value: 80 },
        { month: 'May 2025', value: 80 },
        { month: 'Jun 2025', value: 80 },
        { month: 'Jul 2025', value: 77 },
        { month: 'Aug 2025', value: 0 },
        { month: 'Sep 2025', value: 0 },
        { month: 'Oct 2025', value: 0 },
        { month: 'Nov 2025', value: 0 },
        { month: 'Dec 2025', value: 0 },
        { month: 'Jan 2026', value: 0 },
        { month: 'Feb 2026', value: 0 },
        { month: 'Mar 2026', value: 0 }
    ];

    // Data untuk earnings table
    const earningsData = [
        { 
            component: 'Basic', 
            ytdTotal: 200000.00,
            july2025: 50000.00,
            june2025: 50000.00,
            may2025: 50000.00,
            april2025: 50000.00
        },
        { 
            component: 'House Rent Allowance', 
            ytdTotal: 60000.00,
            july2025: 15000.00,
            june2025: 15000.00,
            may2025: 15000.00,
            april2025: 15000.00
        },
        { 
            component: 'Fixed Allowance', 
            ytdTotal: 28300.00,
            july2025: 7075.00,
            june2025: 7075.00,
            may2025: 7075.00,
            april2025: 7075.00
        },
        { 
            component: 'Transport Allowance', 
            ytdTotal: 6400.00,
            july2025: 1600.00,
            june2025: 1600.00,
            may2025: 1600.00,
            april2025: 1600.00
        },
        { 
            component: 'Unclaimed Vehicle Maintenance Reimbursement', 
            ytdTotal: 24000.00,
            july2025: 6000.00,
            june2025: 6000.00,
            may2025: 6000.00,
            april2025: 6000.00
        },
        { 
            component: 'Unclaimed Dress', 
            ytdTotal: 2000.00,
            july2025: 500.00,
            june2025: 500.00,
            may2025: 500.00,
            april2025: 500.00
        },
        { 
            component: 'Telephone Allowce %', 
            ytdTotal: 6000.00,
            july2025: 1500.00,
            june2025: 1500.00,
            may2025: 1500.00,
            april2025: 1500.00
        },
        { 
            component: 'On Site Allowance', 
            ytdTotal: 20000.00,
            july2025: 5000.00,
            june2025: 5000.00,
            may2025: 5000.00,
            april2025: 5000.00
        }
    ];

    const contributionsData = [
        { 
            component: 'EPF Contribution', 
            ytdTotal: 24000.00,
            july2025: 6000.00,
            june2025: 6000.00,
            may2025: 6000.00,
            april2025: 6000.00
        }
    ];

    const deductionsData = [
        { 
            component: 'Business', 
            ytdTotal: 3000.00,
            july2025: 3000.00,
            june2025: 0.00,
            may2025: 0.00,
            april2025: 0.00
        }
    ];

    const totalsData = {
        totalEarnings: { ytdTotal: 346700.00, july2025: 86675.00, june2025: 86675.00, may2025: 86675.00, april2025: 86675.00 },
        totalStatutories: { ytdTotal: 24000.00, july2025: 6000.00, june2025: 6000.00, may2025: 6000.00, april2025: 6000.00 },
        totalDeductions: { ytdTotal: 3000.00, july2025: 3000.00, june2025: 0.00, may2025: 0.00, april2025: 0.00 },
        takeHome: { ytdTotal: 319700.00, july2025: 77675.00, june2025: 80675.00, may2025: 80675.00, april2025: 80675.00 }
    };

    const formatCurrency = (amount) => {
        return `₹${amount.toLocaleString()}`;
    };

    return (
        <div className="w-full h-full bg-gray-50 overflow-y-auto">
            <div className="max-w-7xl mx-auto p-6">
                {/* Header Section */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h1 className="text-xl font-semibold text-gray-900">
                            For the financial year: {selectedYear}
                        </h1>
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
                                    <div className="absolute top-full right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-10">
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

                    {/* Line Chart */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 40 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis 
                                        dataKey="month" 
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#666' }}
                                        angle={-45}
                                        textAnchor="end"
                                        height={60}
                                    />
                                    <YAxis 
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#666' }}
                                        domain={[0, 90]}
                                        tickFormatter={(value) => `${value}k`}
                                    />
                                    <Line 
                                        type="monotone" 
                                        dataKey="value" 
                                        stroke="#3B82F6" 
                                        strokeWidth={2}
                                        dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                                        activeDot={{ r: 6, fill: '#1D4ED8' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Earnings Table */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-80">
                                        Component
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        YTD Total
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        July 2025
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        June 2025
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        May 2025
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        April 2025
                                        <div className="flex items-center justify-end mt-1 space-x-1">
                                            <CaretLeftIcon size={12} className="text-gray-400 cursor-pointer hover:text-gray-600" />
                                            <CaretRightIcon size={12} className="text-gray-400 cursor-pointer hover:text-gray-600" />
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {/* Earnings Section */}
                                <tr className="bg-gray-50">
                                    <td colSpan={6} className="px-6 py-3 text-sm font-medium text-gray-900">
                                        Earnings
                                    </td>
                                </tr>
                                {earningsData.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-900">{row.component}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                                            {formatCurrency(row.ytdTotal)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.july2025)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.june2025)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.may2025)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.april2025)}
                                        </td>
                                    </tr>
                                ))}
                                
                                {/* Total Earnings */}
                                <tr className="bg-blue-50 border-t-2 border-blue-200">
                                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">Total Earnings</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalEarnings.ytdTotal)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalEarnings.july2025)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalEarnings.june2025)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalEarnings.may2025)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalEarnings.april2025)}
                                    </td>
                                </tr>

                                {/* Contributions Section */}
                                <tr className="bg-gray-50">
                                    <td colSpan={6} className="px-6 py-3 text-sm font-medium text-gray-900">
                                        Contributions
                                    </td>
                                </tr>
                                {contributionsData.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-900">{row.component}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                                            {formatCurrency(row.ytdTotal)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.july2025)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.june2025)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.may2025)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.april2025)}
                                        </td>
                                    </tr>
                                ))}

                                {/* Total Statutories */}
                                <tr className="bg-green-50 border-t border-green-200">
                                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">Total Statutories</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalStatutories.ytdTotal)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalStatutories.july2025)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalStatutories.june2025)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalStatutories.may2025)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalStatutories.april2025)}
                                    </td>
                                </tr>

                                {/* Deductions Section */}
                                <tr className="bg-gray-50">
                                    <td colSpan={6} className="px-6 py-3 text-sm font-medium text-gray-900">
                                        Deductions
                                    </td>
                                </tr>
                                {deductionsData.map((row, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-900">{row.component}</td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right font-medium">
                                            {formatCurrency(row.ytdTotal)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.july2025)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.june2025)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.may2025)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 text-right">
                                            {formatCurrency(row.april2025)}
                                        </td>
                                    </tr>
                                ))}

                                {/* Total Deductions */}
                                <tr className="bg-red-50 border-t border-red-200">
                                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">Total Deductions</td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalDeductions.ytdTotal)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalDeductions.july2025)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalDeductions.june2025)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalDeductions.may2025)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 text-right">
                                        {formatCurrency(totalsData.totalDeductions.april2025)}
                                    </td>
                                </tr>

                                {/* Take Home */}
                                <tr className="bg-emerald-50 border-t-2 border-emerald-300">
                                    <td className="px-6 py-4 text-lg font-bold text-gray-900">Take Home</td>
                                    <td className="px-6 py-4 text-lg font-bold text-emerald-700 text-right">
                                        {formatCurrency(totalsData.takeHome.ytdTotal)}
                                    </td>
                                    <td className="px-6 py-4 text-base font-semibold text-gray-900 text-right">
                                        {formatCurrency(totalsData.takeHome.july2025)}
                                    </td>
                                    <td className="px-6 py-4 text-base font-semibold text-gray-900 text-right">
                                        {formatCurrency(totalsData.takeHome.june2025)}
                                    </td>
                                    <td className="px-6 py-4 text-base font-semibold text-gray-900 text-right">
                                        {formatCurrency(totalsData.takeHome.may2025)}
                                    </td>
                                    <td className="px-6 py-4 text-base font-semibold text-gray-900 text-right">
                                        {formatCurrency(totalsData.takeHome.april2025)}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AnnualEarningEmployeePortal;
