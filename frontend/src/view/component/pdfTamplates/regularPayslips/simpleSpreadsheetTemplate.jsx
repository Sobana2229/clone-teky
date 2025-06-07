import { useRef } from "react";

function SimpleSpreadsheetTemplate() {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md border border-gray-300">
            {/* Header Section */}
            <div className="flex justify-between items-start mb-6 pb-4 border-b border-gray-300">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">emaar2</h1>
                    <p className="text-sm text-gray-600 leading-relaxed max-w-md">
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem 
                        Ipsum has been the industry's standard dummy text ever since the 1500s, when an 
                        unknown printer took a galley of type and scrambled it to make address 2 chennai 
                        Tamil Nadu 600008 India
                    </p>
                </div>
                <div className="w-24 h-16 bg-gray-200 border border-gray-300 flex-shrink-0"></div>
            </div>

            {/* Payslip Title */}
            <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">Payslip for the month of May 2025</h2>

            {/* Pay Summary Section */}
            <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-800 mb-4 bg-gray-100 p-2 border border-gray-300">PAY SUMMARY</h3>
                
                <div className="flex justify-between">
                    {/* Left Column - Employee Details */}
                    <div className="flex-1 mr-8">
                        <table className="w-full text-sm border-collapse">
                            <tbody>
                                <tr className="border-b border-gray-200">
                                    <td className="py-2 text-gray-700 font-medium">Employee Name</td>
                                    <td className="py-2 text-gray-800">: Preet Setty, emp012</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-2 text-gray-700 font-medium">Designation</td>
                                    <td className="py-2 text-gray-800">: Software Engineer</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-2 text-gray-700 font-medium">Date of Joining</td>
                                    <td className="py-2 text-gray-800">: 21-09-2014</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-2 text-gray-700 font-medium">Pay Period</td>
                                    <td className="py-2 text-gray-800">: May 2025</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-2 text-gray-700 font-medium">Pay Date</td>
                                    <td className="py-2 text-gray-800">: 31/05/2025</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-2 text-gray-700 font-medium">PF A/C Number</td>
                                    <td className="py-2 text-gray-800">: AA/AAA/0000000/000/0000000</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-2 text-gray-700 font-medium">UAN</td>
                                    <td className="py-2 text-gray-800">: 101010101010</td>
                                </tr>
                                <tr className="border-b border-gray-200">
                                    <td className="py-2 text-gray-700 font-medium">ESI Number</td>
                                    <td className="py-2 text-gray-800">: 1234567890</td>
                                </tr>
                                <tr>
                                    <td className="py-2 text-gray-700 font-medium">Bank Account No</td>
                                    <td className="py-2 text-gray-800">: 101010101010101</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Right Column - Total Net Pay */}
                    <div className="text-right border border-gray-300 p-4 bg-gray-50">
                        <div className="text-gray-600 text-sm mb-2">Total Net Pay</div>
                        <div className="text-3xl font-bold text-gray-800">₹97,870.00</div>
                        <div className="text-xs text-gray-500 mt-2">Paid Days: 28 | LOP Days: 3</div>
                    </div>
                </div>
            </div>

            {/* Main Table - Earnings and Deductions */}
            <div className="mb-6">
                <table className="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border border-gray-300 p-3 text-left font-semibold text-gray-800">EARNINGS</th>
                            <th className="border border-gray-300 p-3 text-right font-semibold text-gray-800">AMOUNT</th>
                            <th className="border border-gray-300 p-3 text-right font-semibold text-gray-800">YTD</th>
                            <th className="border border-gray-300 p-3 text-left font-semibold text-gray-800">DEDUCTIONS</th>
                            <th className="border border-gray-300 p-3 text-right font-semibold text-gray-800">AMOUNT</th>
                            <th className="border border-gray-300 p-3 text-right font-semibold text-gray-800">YTD</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="border border-gray-300 p-3 text-gray-800">Basic</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹60,000.00</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹1,20,000.00</td>
                            <td className="border border-gray-300 p-3 text-gray-800">Income Tax</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹22,130.00</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹2,65,554.00</td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 text-gray-800">House Rent Allowance</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹60,000.00</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹1,20,000.00</td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 text-gray-800">Conveyance Allowance</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 text-gray-800">Fixed Allowance</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 text-gray-800">Bonus</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 text-gray-800">Commission</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 text-gray-800">Leave Encashment</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹0.00</td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                        </tr>
                        <tr className="bg-gray-50 font-semibold">
                            <td className="border border-gray-300 p-3 text-gray-800">Gross Earnings</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹1,20,000.00</td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                            <td className="border border-gray-300 p-3 text-gray-800">Total Deductions</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹22,130.00</td>
                            <td className="border border-gray-300 p-3 text-gray-300"></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Net Pay Summary */}
            <div className="mb-6">
                <table className="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border border-gray-300 p-3 text-left font-semibold text-gray-800">NET PAY</th>
                            <th className="border border-gray-300 p-3 text-right font-semibold text-gray-800">AMOUNT</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className="border border-gray-300 p-3 text-gray-800">Gross Earnings</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹1,20,000.00</td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 text-gray-800">Total Deductions</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">(-) ₹22,130.00</td>
                        </tr>
                        <tr className="bg-gray-50 font-semibold">
                            <td className="border border-gray-300 p-3 text-gray-800">Total Net Payable</td>
                            <td className="border border-gray-300 p-3 text-right text-gray-800">₹97,870.00</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* Final Amount in Words */}
            <div className="bg-gray-50 p-4 border border-gray-300 mb-4">
                <div className="text-center">
                    <span className="text-lg font-bold text-gray-800">
                        Total Net Payable ₹97,870.00 
                    </span>
                    <span className="text-sm text-gray-600">
                        (Indian Rupee Ninety-Seven Thousand Eight Hundred Seventy Only)
                    </span>
                </div>
                <div className="text-center text-xs text-gray-500 mt-2">
                    **Total Net Payable = Gross Earnings - Total Deductions
                </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-gray-500 border-t border-gray-300 pt-4">
                -- This is a system-generated document. --
            </div>
        </div>
    );
}

export default SimpleSpreadsheetTemplate;