import { useRef } from "react";

function MiniTemplate() {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md border">
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">emaar2</h1>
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
            <div className="text-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Payslip for the month of May 2025</h2>
            </div>

            {/* Pay Summary */}
            <div className="mb-6">
                <h3 className="text-sm font-semibold text-gray-800 mb-4 uppercase tracking-wide">PAY SUMMARY</h3>
                
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                    <div className="flex">
                        <span className="text-gray-600 w-32">Employee Name</span>
                        <span className="text-gray-800">: Preet Setty</span>
                    </div>
                    <div className="flex">
                        <span className="text-gray-600 w-32">Employee ID</span>
                        <span className="text-gray-800">: emp012</span>
                    </div>
                    
                    <div className="flex">
                        <span className="text-gray-600 w-32">Designation</span>
                        <span className="text-gray-800">: Software Engineer</span>
                    </div>
                    <div className="flex">
                        <span className="text-gray-600 w-32">Bank Account No</span>
                        <span className="text-gray-800">: 101010101010101</span>
                    </div>
                    
                    <div className="flex">
                        <span className="text-gray-600 w-32">Date of Joining</span>
                        <span className="text-gray-800">: 21-09-2014</span>
                    </div>
                    <div className="flex">
                        <span className="text-gray-600 w-32">LOP Days</span>
                        <span className="text-gray-800">: 3</span>
                    </div>
                    
                    <div className="flex">
                        <span className="text-gray-600 w-32">Paid Days</span>
                        <span className="text-gray-800">: 28</span>
                    </div>
                    <div className="flex">
                        <span className="text-gray-600 w-32">UAN</span>
                        <span className="text-gray-800">: 101010101010</span>
                    </div>
                    
                    <div className="flex col-span-2">
                        <span className="text-gray-600 w-32">PF A/C Number</span>
                        <span className="text-gray-800">: AA/AAA/0000000/000/0000000</span>
                    </div>
                    
                    <div className="flex col-span-2">
                        <span className="text-gray-600 w-32">ESI Number</span>
                        <span className="text-gray-800">: 1234567890</span>
                    </div>
                </div>
            </div>

            {/* Earnings and Deductions Table */}
            <div className="mb-6">
                <div className="border border-gray-300">
                    {/* Table Headers */}
                    <div className="grid grid-cols-5 bg-gray-50 border-b border-gray-300 text-sm font-semibold text-gray-800">
                        <div className="p-3 border-r border-gray-300">EARNINGS</div>
                        <div className="p-3 text-center border-r border-gray-300">AMOUNT</div>
                        <div className="p-3 text-center border-r border-gray-300">YTD</div>
                        <div className="p-3 text-center border-r border-gray-300">DEDUCTIONS</div>
                        <div className="p-3 text-center border-r border-gray-300">AMOUNT</div>
                        <div className="p-3 text-center">YTD</div>
                    </div>

                    {/* Table Rows */}
                    <div className="grid grid-cols-6 text-sm border-b border-gray-300">
                        <div className="p-3 border-r border-gray-300">Basic</div>
                        <div className="p-3 text-center border-r border-gray-300">₹60,000.00</div>
                        <div className="p-3 text-center border-r border-gray-300">₹1,20,000.00</div>
                        <div className="p-3 border-r border-gray-300">Income Tax</div>
                        <div className="p-3 text-center border-r border-gray-300">₹22,130.00</div>
                        <div className="p-3 text-center">₹2,65,554.00</div>
                    </div>

                    <div className="grid grid-cols-6 text-sm border-b border-gray-300">
                        <div className="p-3 border-r border-gray-300">House Rent Allowance</div>
                        <div className="p-3 text-center border-r border-gray-300">₹60,000.00</div>
                        <div className="p-3 text-center border-r border-gray-300">₹1,20,000.00</div>
                        <div className="p-3 border-r border-gray-300"></div>
                        <div className="p-3 text-center border-r border-gray-300"></div>
                        <div className="p-3 text-center"></div>
                    </div>

                    <div className="grid grid-cols-6 text-sm border-b border-gray-300">
                        <div className="p-3 border-r border-gray-300">Conveyance Allowance</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 border-r border-gray-300"></div>
                        <div className="p-3 text-center border-r border-gray-300"></div>
                        <div className="p-3 text-center"></div>
                    </div>

                    <div className="grid grid-cols-6 text-sm border-b border-gray-300">
                        <div className="p-3 border-r border-gray-300">Fixed Allowance</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 border-r border-gray-300"></div>
                        <div className="p-3 text-center border-r border-gray-300"></div>
                        <div className="p-3 text-center"></div>
                    </div>

                    <div className="grid grid-cols-6 text-sm border-b border-gray-300">
                        <div className="p-3 border-r border-gray-300">Bonus</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 border-r border-gray-300"></div>
                        <div className="p-3 text-center border-r border-gray-300"></div>
                        <div className="p-3 text-center"></div>
                    </div>

                    <div className="grid grid-cols-6 text-sm border-b border-gray-300">
                        <div className="p-3 border-r border-gray-300">Commission</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 border-r border-gray-300"></div>
                        <div className="p-3 text-center border-r border-gray-300"></div>
                        <div className="p-3 text-center"></div>
                    </div>

                    <div className="grid grid-cols-6 text-sm border-b border-gray-300">
                        <div className="p-3 border-r border-gray-300">Leave Encashment</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 text-center border-r border-gray-300">₹0.00</div>
                        <div className="p-3 border-r border-gray-300"></div>
                        <div className="p-3 text-center border-r border-gray-300"></div>
                        <div className="p-3 text-center"></div>
                    </div>

                    {/* Totals */}
                    <div className="grid grid-cols-6 text-sm font-semibold bg-gray-50">
                        <div className="p-3 border-r border-gray-300">Gross Earnings</div>
                        <div className="p-3 text-center border-r border-gray-300">₹1,20,000.00</div>
                        <div className="p-3 text-center border-r border-gray-300"></div>
                        <div className="p-3 border-r border-gray-300">Total Deductions</div>
                        <div className="p-3 text-center border-r border-gray-300">₹22,130.00</div>
                        <div className="p-3 text-center"></div>
                    </div>
                </div>
            </div>

            {/* Net Payable */}
            <div className="text-center mb-4">
                <div className="text-lg font-bold text-gray-800 mb-1">
                    Total Net Payable ₹97,870.00 (Indian Rupee Ninety-Seven Thousand Eight Hundred Seventy Only)
                </div>
            </div>

            {/* Formula */}
            <div className="text-center text-sm text-gray-600 mb-6">
                **Total Net Payable = Gross Earnings - Total Deductions
            </div>

            {/* Footer */}
            <div className="text-center text-sm text-gray-500">
                -- This is a system-generated document. --
            </div>
        </div>
    );
}

export default MiniTemplate;