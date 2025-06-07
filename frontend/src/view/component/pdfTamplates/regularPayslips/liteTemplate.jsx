import { useRef } from "react";

function LiteTemplate() {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md">
            {/* Header Section */}
            <div className="flex justify-between items-start mb-6 pb-4 border-b-2 border-blue-200">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">emaar2</h1>
                    <p className="text-sm text-gray-600 leading-relaxed max-w-md">
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem 
                        Ipsum has been the industry's standard dummy text ever since the 1500s, when an 
                        unknown printer took a galley of type and scrambled it to make address 2 chennai 
                        Tamil Nadu 600008 India
                    </p>
                </div>
                <div className="w-20 h-20 bg-gray-200 rounded flex-shrink-0"></div>
            </div>

            {/* Payslip Title */}
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Payslip for the month of May 2025</h2>

            {/* Pay Summary Section */}
            <div className="mb-8">
                <h3 className="text-blue-600 font-semibold mb-4 text-sm uppercase tracking-wide">PAY SUMMARY</h3>
                
                <div className="flex justify-between items-start">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
                        <div>
                            <span className="text-gray-600">Employee Name:</span>
                            <span className="ml-8 text-gray-800">Preet Setty, emp012</span>
                        </div>
                        <div>
                            <span className="text-gray-600">Designation:</span>
                            <span className="ml-8 text-gray-800">Software Engineer</span>
                        </div>
                        <div>
                            <span className="text-gray-600">Date of Joining:</span>
                            <span className="ml-8 text-gray-800">21-09-2014</span>
                        </div>
                        <div>
                            <span className="text-gray-600">Pay Period:</span>
                            <span className="ml-8 text-gray-800">May 2025</span>
                        </div>
                        <div>
                            <span className="text-gray-600">Pay Date:</span>
                            <span className="ml-8 text-gray-800">31/05/2025</span>
                        </div>
                        <div>
                            <span className="text-gray-600">PF A/C Number:</span>
                            <span className="ml-8 text-gray-800">AA/AAA/0000000/000/0000000</span>
                        </div>
                        <div>
                            <span className="text-gray-600">UAN:</span>
                            <span className="ml-8 text-gray-800">101010101010</span>
                        </div>
                        <div>
                            <span className="text-gray-600">ESI Number:</span>
                            <span className="ml-8 text-gray-800">1234567890</span>
                        </div>
                        <div>
                            <span className="text-gray-600">Bank Account No:</span>
                            <span className="ml-8 text-gray-800">101010101010101</span>
                        </div>
                    </div>
                    
                    <div className="text-right">
                        <div className="text-gray-600 text-sm mb-1">Total Net Pay</div>
                        <div className="text-3xl font-bold text-gray-800">₹97,870.00</div>
                        <div className="text-xs text-gray-500 mt-2">Paid Days: 28 | LOP Days: 3</div>
                    </div>
                </div>
            </div>

            {/* Earnings Section */}
            <div className="mb-6 border-t-2 border-blue-200 pt-6">
                <div className="grid grid-cols-3 gap-4 mb-4">
                    <h3 className="text-blue-600 font-semibold text-sm uppercase tracking-wide">EARNINGS</h3>
                    <h3 className="text-blue-600 font-semibold text-sm uppercase tracking-wide text-right">AMOUNT</h3>
                    <h3 className="text-blue-600 font-semibold text-sm uppercase tracking-wide text-right">YTD</h3>
                </div>
                
                <div className="space-y-2 text-sm">
                    <div className="grid grid-cols-3 gap-4 py-1">
                        <span className="text-gray-800">Basic</span>
                        <span className="text-right text-gray-800">₹60,000.00</span>
                        <span className="text-right text-gray-800">₹1,20,000.00</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 py-1">
                        <span className="text-gray-800">House Rent Allowance</span>
                        <span className="text-right text-gray-800">₹60,000.00</span>
                        <span className="text-right text-gray-800">₹1,20,000.00</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 py-1">
                        <span className="text-gray-800">Conveyance Allowance</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 py-1">
                        <span className="text-gray-800">Fixed Allowance</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 py-1">
                        <span className="text-gray-800">Bonus</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 py-1">
                        <span className="text-gray-800">Commission</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 py-1">
                        <span className="text-gray-800">Leave Encashment</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                        <span className="text-right text-gray-800">₹0.00</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 py-2 border-t border-gray-200 font-semibold">
                        <span className="text-gray-800">Gross Earnings</span>
                        <span className="text-right text-gray-800">₹1,20,000.00</span>
                        <span className="text-right text-gray-800"></span>
                    </div>
                </div>
            </div>

            {/* Deductions Section */}
            <div className="mb-8 border-t-2 border-blue-200 pt-6">
                <div className="grid grid-cols-3 gap-4 mb-4">
                    <h3 className="text-blue-600 font-semibold text-sm uppercase tracking-wide">DEDUCTIONS</h3>
                    <h3 className="text-blue-600 font-semibold text-sm uppercase tracking-wide text-right">(-) AMOUNT</h3>
                    <h3 className="text-blue-600 font-semibold text-sm uppercase tracking-wide text-right">YTD</h3>
                </div>
                
                <div className="space-y-2 text-sm">
                    <div className="grid grid-cols-3 gap-4 py-1">
                        <span className="text-gray-800">Income Tax</span>
                        <span className="text-right text-gray-800">₹22,130.00</span>
                        <span className="text-right text-gray-800">₹2,65,554.00</span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 py-2 border-t border-gray-200 font-semibold">
                        <span className="text-gray-800">Total Deductions</span>
                        <span className="text-right text-gray-800">₹22,130.00</span>
                        <span className="text-right text-gray-800"></span>
                    </div>
                </div>
            </div>

            {/* Net Pay Section */}
            <div className="mb-8 border-t-2 border-blue-200 pt-6">
                <div className="grid grid-cols-2 gap-4 text-sm font-semibold">
                    <span className="text-gray-800">NET PAY (Gross Earnings - Total Deductions)</span>
                    <span className="text-right text-gray-800">₹97,870.00</span>
                </div>
            </div>

            {/* Final Amount Section */}
            <div className="bg-gray-50 p-6 rounded-lg mb-6">
                <div className="text-center">
                    <span className="text-lg font-bold text-gray-800">
                        Total Net Payable ₹97,870.00 
                    </span>
                    <span className="text-sm text-gray-600 ml-2">
                        (Indian Rupee Ninety-Seven Thousand Eight Hundred Seventy Only)
                    </span>
                </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-gray-500 border-t border-gray-200 pt-4">
                -- This is a system-generated document. --
            </div>
        </div>
    );
}

export default LiteTemplate;