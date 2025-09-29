import { Info, Download } from "@phosphor-icons/react";
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

function SalaryStructureEmployeePortal() {
    // Mock data untuk salary breakdown
    const salaryData = {
        monthlyCTC: 100000.00,
        yearlyCTC: 1200000.00,
        breakdown: {
            earnings: 80175.00,
            reimbursements: 5000.00,
            benefits: 6325.00
        }
    };

    // Data untuk pie chart
    const pieChartData = [
        { name: 'Earnings', value: salaryData.breakdown.earnings, color: '#10B981' },
        { name: 'Reimbursements', value: salaryData.breakdown.reimbursements, color: '#3B82F6' },
        { name: 'Benefits', value: salaryData.breakdown.benefits, color: '#F59E0B' }
    ];

    const earningsData = [
        { name: "Basic", amount: 50000.00 },
        { name: "House Rent Allowance", amount: 15000.00 },
        { name: "Transport Allowance", amount: 1600.00 },
        { name: "On Site", amount: 5000.00 },
        { name: "Telephone Allowce", amount: 1500.00 },
        { name: "Fixed Allowance", amount: 7075.00 }
    ];

    const reimbursementsData = [
        { name: "Fuel Reimbursement", amount: 5000.00, hasInfo: true }
    ];

    const flexibleBenefitData = [
        { name: "Vehicle Maintenance Reimbursement", amount: 6000.00, hasInfo: true },
        { name: "laptop", amount: 2000.00, hasInfo: true },
        { name: "Dress", amount: 500.00, hasInfo: true }
    ];

    const benefitsData = [
        { name: "EPF - Employer Contribution", amount: 6000.00 },
        { name: "EDLI - Employer Contribution", amount: 75.00 },
        { name: "EPF Admin Charges - Employer Contribution", amount: 250.00 }
    ];

    const otherBenefitsData = {
        epfContribution: {
            employerContribution: "12.00% of PF Wages",
            yourContribution: "12.00% of PF Wages"
        }
    };

    return (
        <div className="w-full h-full bg-gray-50 overflow-y-auto">
            <div className="max-w-7xl mx-auto p-6">
                {/* Header Section with Chart */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <div className="flex items-center space-x-8">
                        {/* Pie Chart */}
                        <div className="flex-shrink-0">
                            <div className="relative w-32 h-32">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieChartData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={35}
                                            outerRadius={60}
                                            paddingAngle={2}
                                            dataKey="value"
                                        >
                                            {pieChartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-xs font-medium text-gray-600 text-center">
                                        Salary<br />Breakup
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        {/* CTC Info */}
                        <div className="flex-1">
                            <div className="flex items-center space-x-4 mb-2">
                                <h2 className="text-2xl font-bold text-gray-900">
                                    Monthly CTC: ₹{salaryData.monthlyCTC.toLocaleString()}
                                </h2>
                                <button className="text-blue-500 hover:text-blue-600 flex items-center space-x-1">
                                    <Download size={16} />
                                    <span className="text-sm">Salary Structure</span>
                                </button>
                            </div>
                            <p className="text-gray-500 mb-4">
                                Yearly CTC: ₹{salaryData.yearlyCTC.toLocaleString()}
                            </p>
                            
                            {/* Breakdown Cards */}
                            <div className="flex space-x-8">
                                <div className="flex flex-col">
                                    <div className="text-2xl font-bold text-gray-900">₹{salaryData.breakdown.earnings.toLocaleString()}</div>
                                    <div className="text-sm text-green-600 font-medium">Earnings</div>
                                </div>
                                <div className="flex flex-col">
                                    <div className="text-2xl font-bold text-gray-900">₹{salaryData.breakdown.reimbursements.toLocaleString()}</div>
                                    <div className="text-sm text-blue-600 font-medium">Reimbursements</div>
                                </div>
                                <div className="flex flex-col">
                                    <div className="text-2xl font-bold text-gray-900">₹{salaryData.breakdown.benefits.toLocaleString()}</div>
                                    <div className="text-sm text-yellow-600 font-medium">Benefits</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content in Single Column Layout */}
                <div className="space-y-6">
                    {/* Earnings Section */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Earnings</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {earningsData.map((item, index) => (
                                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                                    <span className="text-gray-600">{item.name}</span>
                                    <span className="font-medium text-gray-900">₹{item.amount.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Reimbursements Section */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Reimbursements</h3>
                        <div className="space-y-3 mb-6">
                            {reimbursementsData.map((item, index) => (
                                <div key={index} className="flex justify-between items-center py-2">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-gray-600">{item.name}</span>
                                        {item.hasInfo && (
                                            <Info size={16} className="text-gray-400" />
                                        )}
                                    </div>
                                    <span className="font-medium text-gray-900">₹{item.amount.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>

                        {/* Flexible Benefit Plan Components */}
                        <div className="border-t pt-4">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-medium text-gray-700">Flexible Benefit Plan Components</h4>
                                <button className="text-blue-500 hover:text-blue-600 text-sm">
                                    View Declaration
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {flexibleBenefitData.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                                        <div className="flex items-center space-x-2">
                                            <span className="text-gray-600">{item.name}</span>
                                            {item.hasInfo && (
                                                <Info size={16} className="text-gray-400" />
                                            )}
                                        </div>
                                        <span className="font-medium text-gray-900">₹{item.amount.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Benefits Section */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Benefits</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            {benefitsData.map((item, index) => (
                                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                                    <span className="text-gray-600">{item.name}</span>
                                    <span className="font-medium text-gray-900">₹{item.amount.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>

                        {/* Monthly CTC Total */}
                        <div className="border-t pt-4 bg-gray-50 -m-6 mt-4 p-6 rounded-b-lg">
                            <div className="flex justify-between items-center">
                                <span className="font-semibold text-gray-900 text-lg">Monthly CTC</span>
                                <span className="text-2xl font-bold text-gray-900">₹{salaryData.monthlyCTC.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Other Benefits Section */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div className="flex items-center space-x-2 mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Other Benefits</h3>
                            <Info size={16} className="text-gray-400" />
                        </div>
                        
                        <div>
                            <h4 className="font-medium text-gray-700 mb-3">EPF Contribution</h4>
                            <div className="space-y-2">
                                <div className="flex justify-between items-center py-1">
                                    <span className="text-gray-600">• Employer Contribution</span>
                                    <span className="font-medium text-gray-900">{otherBenefitsData.epfContribution.employerContribution}</span>
                                </div>
                                <div className="flex justify-between items-center py-1">
                                    <span className="text-gray-600">• Your Contribution</span>
                                    <span className="font-medium text-gray-900">{otherBenefitsData.epfContribution.yourContribution}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SalaryStructureEmployeePortal;