import { useRef } from "react";

function ProfessionalTemplate() {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md border border-gray-300">
            {/* Header Section */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-4">emaar2</h1>
                    <p className="text-sm text-gray-600 leading-relaxed max-w-lg">
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem 
                        Ipsum has been the industry's standard dummy text ever since the 1500s, when an 
                        unknown printer took a galley of type and scrambled it to make address 2 chennai 
                        Tamil Nadu 600008 India
                    </p>
                </div>
                <div className="w-24 h-16 bg-gray-200 border border-gray-300 flex-shrink-0"></div>
            </div>

            {/* Payslip Title and Net Pay */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Payslip for the month of May 2025</h2>
                    
                    {/* Employee Details */}
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">PREET SETTY, EMP012</h3>
                        <p className="text-sm text-gray-700">Software Engineer | Date of Joining: 21-09-2014</p>
                    </div>
                </div>
                
                <div className="text-right">
                    <div className="text-sm text-gray-600 mb-1">Total Net Pay</div>
                    <div className="text-4xl font-bold text-gray-900">₹97,870.00</div>
                    <div className="text-xs text-gray-500 mt-2">Paid Days: 28 | LOP Days: 3</div>
                </div>
            </div>

            {/* Dotted Line Separator */}
            <div className="border-t border-dotted border-gray-400 mb-8"></div>

            {/* Account Details */}
            <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
                <div>
                    <div className="mb-2">
                        <span className="text-gray-600">PF A/C Number</span>
                        <span className="ml-4 text-gray-900">: AA/AAA/0000000/000/0000000</span>
                    </div>
                    <div>
                        <span className="text-gray-600">Bank Account No</span>
                        <span className="ml-4 text-gray-900">: 101010101010101</span>
                    </div>
                </div>
                <div>
                    <div className="mb-2">
                        <span className="text-gray-600">UAN</span>
                        <span className="ml-4 text-gray-900">: 101010101010</span>
                    </div>
                    <div>
                        <span className="text-gray-600">ESI Number</span>
                        <span className="ml-4 text-gray-900">: 1234567890</span>
                    </div>
                </div>
            </div>

            {/* Earnings and Deductions Table */}
            <div className="mb-8">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b-2 border-gray-900">
                            <th className="text-left py-3 font-semibold text-gray-900 italic">EARNINGS</th>
                            <th className="text-right py-3 font-semibold text-gray-900 italic">AMOUNT</th>
                            <th className="text-right py-3 font-semibold text-gray-900 italic">YTD</th>
                            <th className="text-left py-3 font-semibold text-gray-900 italic pl-8">DEDUCTIONS</th>
                            <th className="text-right py-3 font-semibold text-gray-900 italic">AMOUNT</th>
                            <th className="text-right py-3 font-semibold text-gray-900 italic">YTD</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-800">Basic</td>
                            <td className="py-2 text-right text-gray-800">₹60,000.00</td>
                            <td className="py-2 text-right text-gray-800">₹1,20,000.00</td>
                            <td className="py-2 text-gray-800 pl-8">Income Tax</td>
                            <td className="py-2 text-right text-gray-800">₹22,130.00</td>
                            <td className="py-2 text-right text-gray-800">₹2,65,554.00</td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-800">House Rent Allowance</td>
                            <td className="py-2 text-right text-gray-800">₹60,000.00</td>
                            <td className="py-2 text-right text-gray-800">₹1,20,000.00</td>
                            <td className="py-2 pl-8"></td>
                            <td className="py-2"></td>
                            <td className="py-2"></td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-800">Conveyance Allowance</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 pl-8"></td>
                            <td className="py-2"></td>
                            <td className="py-2"></td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-800">Fixed Allowance</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 pl-8"></td>
                            <td className="py-2"></td>
                            <td className="py-2"></td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-800">Bonus</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 pl-8"></td>
                            <td className="py-2"></td>
                            <td className="py-2"></td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-800">Commission</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 pl-8"></td>
                            <td className="py-2"></td>
                            <td className="py-2"></td>
                        </tr>
                        <tr className="border-b border-gray-200">
                            <td className="py-2 text-gray-800">Leave Encashment</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 text-right text-gray-800">₹0.00</td>
                            <td className="py-2 pl-8"></td>
                            <td className="py-2"></td>
                            <td className="py-2"></td>
                        </tr>
                        <tr className="border-b-2 border-gray-900 font-semibold">
                            <td className="py-3 text-gray-900">Gross Earnings</td>
                            <td className="py-3 text-right text-gray-900">₹1,20,000.00</td>
                            <td className="py-3"></td>
                            <td className="py-3 text-gray-900 pl-8">Total Deductions</td>
                            <td className="py-3 text-right text-gray-900">₹22,130.00</td>
                            <td className="py-3"></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Final Amount Section */}
            <div className="bg-gray-50 p-6 rounded-sm mb-6 border border-gray-200">
                <div className="text-center">
                    <div className="text-lg font-bold text-gray-900 mb-2">
                        Total Net Payable ₹97,870.00 <span className="text-sm font-normal text-gray-700">(Indian Rupee Ninety-Seven Thousand Eight Hundred Seventy Only)</span>
                    </div>
                    <div className="text-xs text-gray-500">
                        **Total Net Payable = Gross Earnings - Total Deductions
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-gray-500 border-t border-gray-300 pt-4">
                -- This is a system-generated document. --
            </div>
        </div>
    );
}

export default ProfessionalTemplate;