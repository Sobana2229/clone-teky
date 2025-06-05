import { useRef } from "react";

function SimpleTemplate() {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md border">
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-3">emaar2</h1>
                    <p className="text-sm text-gray-600 leading-relaxed max-w-md">
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum 
                        has been the industry's standard dummy text ever since the 1500s, when an unknown 
                        printer took a galley of type and scrambled it to make address 2 chennai Tamil Nadu 
                        600008 India
                    </p>
                </div>
                <div className="w-20 h-16 bg-gray-200 rounded flex-shrink-0 overflow-hidden">
                    <img 
                        src="https://images.unsplash.com/photo-1574158622682-e40e69881006?w=80&h=64&fit=crop&crop=face"
                        alt="Employee" 
                        className="w-full h-full object-cover"
                    />
                </div>
            </div>

            {/* Payslip Title */}
            <h2 className="text-xl font-semibold text-gray-800 mb-8">Payslip for the month of May 2025</h2>

            {/* Pay Summary */}
            <div className="mb-8">
                <h3 className="text-base font-semibold text-gray-800 mb-4">PAY SUMMARY</h3>
                
                <div className="grid grid-cols-3 gap-y-3 gap-x-8 text-sm mb-6">
                    <div className="flex">
                        <span className="text-gray-700 w-32">Employee Name</span>
                        <span className="text-gray-800">: Preet Setty</span>
                    </div>
                    <div className="flex">
                        <span className="text-gray-700 w-24">Employee ID</span>
                        <span className="text-gray-800">: emp012</span>
                    </div>
                    <div className="flex justify-end">
                        <div className="border border-gray-300 p-2 text-center min-w-[120px]">
                            <div className="text-xs text-gray-600 mb-1">Paid Days</div>
                            <div className="font-semibold">28</div>
                        </div>
                    </div>
                    
                    <div className="flex">
                        <span className="text-gray-700 w-32">Designation</span>
                        <span className="text-gray-800">: Software Engineer</span>
                    </div>
                    <div className="flex">
                        <span className="text-gray-700 w-24">UAN</span>
                        <span className="text-gray-800">: 101010101010</span>
                    </div>
                    <div className="flex justify-end">
                        <div className="border border-gray-300 p-2 text-center min-w-[120px]">
                            <div className="text-xs text-gray-600 mb-1">LOP Days</div>
                            <div className="font-semibold">3</div>
                        </div>
                    </div>
                    
                    <div className="flex">
                        <span className="text-gray-700 w-32">Date of Joining</span>
                        <span className="text-gray-800">: 21-09-2014</span>
                    </div>
                    <div className="flex col-span-2">
                        <span className="text-gray-700 w-32">Bank Account No</span>
                        <span className="text-gray-800">: 101010101010101</span>
                    </div>
                    
                    <div className="flex col-span-2">
                        <span className="text-gray-700 w-32">PF A/C Number</span>
                        <span className="text-gray-800">: AA/AAA/0000000/000/0000000</span>
                    </div>
                    
                    <div className="flex col-span-2">
                        <span className="text-gray-700 w-32">ESI Number</span>
                        <span className="text-gray-800">: 1234567890</span>
                    </div>
                </div>
            </div>

            {/* Earnings and Deductions Table */}
            <div className="mb-8">
                <div className="bg-gray-100 p-3 mb-0">
                    <div className="grid grid-cols-5 text-sm font-semibold text-gray-800">
                        <div>EARNINGS</div>
                        <div className="text-right">AMOUNT</div>
                        <div className="text-right">YTD</div>
                        <div className="text-center">DEDUCTIONS</div>
                        <div className="text-right">AMOUNT</div>
                        <div className="text-right">YTD</div>
                    </div>
                </div>

                <div className="space-y-2 text-sm">
                    <div className="grid grid-cols-6 py-2">
                        <div className="text-gray-700">Basic</div>
                        <div className="text-right font-medium">₹60,000.00</div>
                        <div className="text-right text-gray-600">₹1,20,000.00</div>
                        <div className="text-gray-700">Income Tax</div>
                        <div className="text-right font-medium">₹22,130.00</div>
                        <div className="text-right text-gray-600">₹2,65,554.00</div>
                    </div>

                    <div className="grid grid-cols-6 py-2">
                        <div className="text-gray-700">House Rent Allowance</div>
                        <div className="text-right font-medium">₹60,000.00</div>
                        <div className="text-right text-gray-600">₹1,20,000.00</div>
                        <div></div>
                        <div></div>
                        <div></div>
                    </div>

                    <div className="grid grid-cols-6 py-2">
                        <div className="text-gray-700">Conveyance Allowance</div>
                        <div className="text-right font-medium">₹0.00</div>
                        <div className="text-right text-gray-600">₹0.00</div>
                        <div></div>
                        <div></div>
                        <div></div>
                    </div>

                    <div className="grid grid-cols-6 py-2">
                        <div className="text-gray-700">Fixed Allowance</div>
                        <div className="text-right font-medium">₹0.00</div>
                        <div className="text-right text-gray-600">₹0.00</div>
                        <div></div>
                        <div></div>
                        <div></div>
                    </div>

                    <div className="grid grid-cols-6 py-2">
                        <div className="text-gray-700">Bonus</div>
                        <div className="text-right font-medium">₹0.00</div>
                        <div className="text-right text-gray-600">₹0.00</div>
                        <div></div>
                        <div></div>
                        <div></div>
                    </div>

                    <div className="grid grid-cols-6 py-2">
                        <div className="text-gray-700">Commission</div>
                        <div className="text-right font-medium">₹0.00</div>
                        <div className="text-right text-gray-600">₹0.00</div>
                        <div></div>
                        <div></div>
                        <div></div>
                    </div>

                    <div className="grid grid-cols-6 py-2">
                        <div className="text-gray-700">Leave Encashment</div>
                        <div className="text-right font-medium">₹0.00</div>
                        <div className="text-right text-gray-600">₹0.00</div>
                        <div></div>
                        <div></div>
                        <div></div>
                    </div>

                    {/* Totals Row */}
                    <div className="grid grid-cols-6 py-2 font-semibold text-gray-800 border-t border-gray-300 mt-4 pt-4">
                        <div>Gross Earnings</div>
                        <div className="text-right">₹1,20,000.00</div>
                        <div></div>
                        <div>Total Deductions</div>
                        <div className="text-right">₹22,130.00</div>
                        <div></div>
                    </div>
                </div>
            </div>

            {/* Net Payable - Dotted Border Box */}
            <div className="border-2 border-dashed border-green-400 p-4 mb-6 text-center">
                <div className="text-lg font-bold text-gray-800 mb-2">
                    Total Net Payable ₹97,870.00 (Indian Rupee Ninety-Seven Thousand Eight Hundred Seventy Only)
                </div>
                <div className="text-sm text-gray-600">
                    **Total Net Payable = Gross Earnings - Total Deductions
                </div>
            </div>

            {/* Footer */}
            <div className="text-center text-sm text-gray-500">
                -- This is a system-generated document. --
            </div>
        </div>
    );
}

export default SimpleTemplate;