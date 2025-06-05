import { useRef } from "react";

function StandardTemplate() {
    const contentRef = useRef(null);
    
    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md">
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">emaar2</h1>
                    <p className="text-sm text-gray-600 leading-relaxed max-w-md">
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum 
                        has been the industry's standard dummy text ever since the 1500s, when an unknown 
                        printer took a galley of type and scrambled it to make address 2 chennai Tamil Nadu 
                        600008 India
                    </p>
                </div>
                <div className="w-20 h-20 bg-gray-200 rounded flex-shrink-0">
                    <img 
                        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23e5e7eb'/%3E%3Ctext x='40' y='45' text-anchor='middle' font-family='Arial' font-size='12' fill='%23666'%3ELogo%3C/text%3E%3C/svg%3E"
                        alt="Company Logo" 
                        className="w-full h-full object-cover rounded"
                    />
                </div>
            </div>

            {/* Payslip Title */}
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Payslip for the month of May 2025</h2>

            {/* Pay Summary Section */}
            <div className="mb-8">
                <h3 className="text-lg font-medium text-gray-800 mb-4">Pay Summary</h3>
                
                <div className="flex">
                    {/* Employee Details */}
                    <div className="flex-1 space-y-3">
                        <div className="flex">
                            <span className="text-gray-600 w-40">Employee Name</span>
                            <span className="font-medium">Preet Setty, emp012</span>
                        </div>
                        <div className="flex">
                            <span className="text-gray-600 w-40">Designation</span>
                            <span className="font-medium">Software Engineer</span>
                        </div>
                        <div className="flex">
                            <span className="text-gray-600 w-40">Date of Joining</span>
                            <span className="font-medium">21-09-2014</span>
                        </div>
                        <div className="flex">
                            <span className="text-gray-600 w-40">Pay Period</span>
                            <span className="font-medium">May 2025</span>
                        </div>
                        <div className="flex">
                            <span className="text-gray-600 w-40">Pay Date</span>
                            <span className="font-medium">31/05/2025</span>
                        </div>
                        <div className="flex">
                            <span className="text-gray-600 w-40">PF A/C Number</span>
                            <span className="font-medium">AA/AAA/0000000/000/0000000</span>
                        </div>
                        <div className="flex">
                            <span className="text-gray-600 w-40">UAN</span>
                            <span className="font-medium">101010101010</span>
                        </div>
                        <div className="flex">
                            <span className="text-gray-600 w-40">ESI Number</span>
                            <span className="font-medium">1234567890</span>
                        </div>
                        <div className="flex">
                            <span className="text-gray-600 w-40">Bank Account No</span>
                            <span className="font-medium">101010101010101</span>
                        </div>
                    </div>

                    {/* Net Pay Display */}
                    <div className="flex-shrink-0 text-right ml-8">
                        <div className="text-sm text-gray-600 mb-1">Total Net Pay</div>
                        <div className="text-4xl font-bold text-green-600 mb-2">₹97,870.00</div>
                        <div className="text-sm text-gray-600">Paid Days : 28 | LOP Days : 3</div>
                    </div>
                </div>
            </div>

            {/* Earnings and Deductions Table */}
            <div className="grid grid-cols-2 gap-8 mb-8">
                {/* Earnings */}
                <div>
                    <div className="bg-gray-50 p-3 mb-4">
                        <div className="flex justify-between font-semibold text-gray-800">
                            <span>Earnings</span>
                            <div className="flex space-x-16">
                                <span>Amount</span>
                                <span>YTD</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-gray-700">Basic</span>
                            <div className="flex space-x-16">
                                <span className="font-medium">₹60,000.00</span>
                                <span className="font-medium">₹1,20,000.00</span>
                            </div>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-700">House Rent Allowance</span>
                            <div className="flex space-x-16">
                                <span className="font-medium">₹60,000.00</span>
                                <span className="font-medium">₹1,20,000.00</span>
                            </div>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-700">Conveyance Allowance</span>
                            <div className="flex space-x-16">
                                <span className="font-medium">₹0.00</span>
                                <span className="font-medium">₹0.00</span>
                            </div>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-700">Fixed Allowance</span>
                            <div className="flex space-x-16">
                                <span className="font-medium">₹0.00</span>
                                <span className="font-medium">₹0.00</span>
                            </div>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-700">Bonus</span>
                            <div className="flex space-x-16">
                                <span className="font-medium">₹0.00</span>
                                <span className="font-medium">₹0.00</span>
                            </div>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-700">Commission</span>
                            <div className="flex space-x-16">
                                <span className="font-medium">₹0.00</span>
                                <span className="font-medium">₹0.00</span>
                            </div>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-700">Leave Encashment</span>
                            <div className="flex space-x-16">
                                <span className="font-medium">₹0.00</span>
                                <span className="font-medium">₹0.00</span>
                            </div>
                        </div>
                        <div className="border-t pt-2 mt-4">
                            <div className="flex justify-between font-semibold">
                                <span>Gross Earnings</span>
                                <span>₹1,20,000.00</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Deductions */}
                <div>
                    <div className="bg-gray-50 p-3 mb-4">
                        <div className="flex justify-between font-semibold text-gray-800">
                            <span>Deductions</span>
                            <div className="flex space-x-16">
                                <span>Amount</span>
                                <span>YTD</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-gray-700">Income Tax</span>
                            <div className="flex space-x-16">
                                <span className="font-medium">₹22,130.00</span>
                                <span className="font-medium">₹2,65,554.00</span>
                            </div>
                        </div>
                        <div className="border-t pt-2 mt-4">
                            <div className="flex justify-between font-semibold">
                                <span>Total Deductions</span>
                                <span>₹22,130.00</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Net Payable */}
            <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
                <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-800">Total Net Payable ₹97,870.00</span>
                    <span className="text-sm text-gray-600">(Indian Rupee Ninety-Seven Thousand Eight Hundred Seventy Only)</span>
                </div>
            </div>

            {/* Formula */}
            <div className="text-sm text-gray-600 mb-8">
                **Total Net Payable = Gross Earnings - Total Deductions
            </div>

            {/* Footer */}
            <div className="text-center text-sm text-gray-500 border-t pt-4">
                -- This is a system-generated document. --
            </div>
        </div>
    );
}

export default StandardTemplate;