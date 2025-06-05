import { useRef } from "react";

function ElegantTemplate() {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className={`w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md`}>
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-300 rounded-lg flex items-center justify-center">
                        <span className="text-2xl">🐱</span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800">emaar2</h1>
                </div>
                <div className="text-right">
                    <div className="text-gray-600 text-sm">Payslip For the Month</div>
                    <div className="text-xl font-bold">May 2025</div>
                </div>
            </div>

            {/* Employee Summary */}
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">EMPLOYEE SUMMARY</h2>
                <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-3">
                        <div className="flex">
                            <span className="w-32 text-gray-600">Employee Name</span>
                            <span className="text-gray-600 mr-2">:</span>
                            <span className="font-medium">Preet Setty</span>
                        </div>
                        <div className="flex">
                            <span className="w-32 text-gray-600">Employee ID</span>
                            <span className="text-gray-600 mr-2">:</span>
                            <span className="font-medium">emp012</span>
                        </div>
                        <div className="flex">
                            <span className="w-32 text-gray-600">Date of Joining</span>
                            <span className="text-gray-600 mr-2">:</span>
                            <span className="font-medium">21-09-2014</span>
                        </div>
                        <div className="flex">
                            <span className="w-32 text-gray-600">Pay Period</span>
                            <span className="text-gray-600 mr-2">:</span>
                            <span className="font-medium">May 2025</span>
                        </div>
                        <div className="flex">
                            <span className="w-32 text-gray-600">Pay Date</span>
                            <span className="text-gray-600 mr-2">:</span>
                            <span className="font-medium">31/05/2025</span>
                        </div>
                    </div>
                    
                    <div className="bg-green-50 border-l-4 border-green-400 p-6 rounded-r-lg">
                        <div className="text-3xl font-bold text-gray-800">₹97,870.00</div>
                        <div className="text-gray-600 mt-1">Total Net Pay</div>
                        <div className="mt-4 space-y-2">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Paid Days</span>
                                <span className="font-medium">: 28</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">LOP Days</span>
                                <span className="font-medium">: 3</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* PF and UAN */}
            <div className="grid grid-cols-2 gap-8 mb-8">
                <div className="space-y-3">
                    <div className="flex">
                        <span className="w-32 text-gray-600">PF A/C Number</span>
                        <span className="text-gray-600 mr-2">:</span>
                        <span className="font-medium">AA/AAA/0000000/000/0000000</span>
                    </div>
                </div>
                <div className="space-y-3">
                    <div className="flex">
                        <span className="w-32 text-gray-600">UAN</span>
                        <span className="text-gray-600 mr-2">:</span>
                        <span className="font-medium">101010101010</span>
                    </div>
                    <div className="flex">
                        <span className="w-32 text-gray-600">ESI Number</span>
                        <span className="text-gray-600 mr-2">:</span>
                        <span className="font-medium">1234567890</span>
                    </div>
                </div>
            </div>

            {/* Earnings and Deductions Table */}
            <div className="grid grid-cols-2 gap-8 mb-8">
            {/* Earnings */}
            <div>
                <table className="w-full">
                    <thead>
                        <tr className="border-b-2 border-gray-300">
                            <th className="text-left py-3 font-semibold text-gray-700">EARNINGS</th>
                            <th className="text-right py-3 font-semibold text-gray-700">AMOUNT</th>
                        </tr>
                    </thead>
                    <tbody className="space-y-2">
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-600">Basic</td>
                            <td className="py-2 text-right font-medium">₹60,000.00</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-600">House Rent Allowance</td>
                            <td className="py-2 text-right font-medium">₹60,000.00</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-600">Conveyance Allowance</td>
                            <td className="py-2 text-right font-medium">₹0.00</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-600">Fixed Allowance</td>
                            <td className="py-2 text-right font-medium">₹0.00</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-600">Bonus</td>
                            <td className="py-2 text-right font-medium">₹0.00</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-600">Commission</td>
                            <td className="py-2 text-right font-medium">₹0.00</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-600">Leave Encashment</td>
                            <td className="py-2 text-right font-medium">₹0.00</td>
                        </tr>
                        <tr className="border-t-2 border-gray-300 font-semibold">
                            <td className="py-3 text-gray-800">Gross Earnings</td>
                            <td className="py-3 text-right text-gray-800">₹1,20,000.00</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Deductions */}
            <div>
                <table className="w-full">
                    <thead>
                        <tr className="border-b-2 border-gray-300">
                            <th className="text-left py-3 font-semibold text-gray-700">DEDUCTIONS</th>
                            <th className="text-right py-3 font-semibold text-gray-700">AMOUNT</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-600">Income Tax</td>
                            <td className="py-2 text-right font-medium">₹22,130.00</td>
                        </tr>
                        <tr className="border-t-2 border-gray-300 font-semibold">
                            <td className="py-3 text-gray-800">Total Deductions</td>
                            <td className="py-3 text-right text-gray-800">₹22,130.00</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            </div>

            {/* Total Net Payable */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800">TOTAL NET PAYABLE</h3>
                        <p className="text-gray-600 text-sm">Gross Earnings - Total Deductions</p>
                    </div>
                    <div className="text-3xl font-bold text-gray-800">₹97,870.00</div>
                </div>
            </div>

            {/* Amount in Words */}
            <div className="text-center text-gray-600 text-sm">
                <span className="font-medium">Amount In Words :</span> Indian Rupee Ninety-Seven Thousand Eight Hundred Seventy Only
            </div>
        </div>
    );
}

export default ElegantTemplate;
