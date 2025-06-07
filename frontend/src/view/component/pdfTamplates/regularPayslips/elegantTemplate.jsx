import { useRef } from "react";

function ElegantTemplate({imgUrl=""}) {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className={`w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md`}>
            {/* Header */}
            <div className="flex justify-between items-center mb-8 border-b pb-3">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                        <img src={imgUrl} alt="logo_tamplates" className="w-full h-full object-cover" />
                    </div>
                    <div className="w-[60%] flex flex-col space-y-2">
                        <h1 className="text-2xl font-bold text-gray-800">emaar2</h1>
                        <p className="text-xs">
                            Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make address 2 chennai Tamil Nadu 600008 India
                        </p>
                    </div>
                </div>
                <div className="text-right w-[40%] h-full flex items-end justify-center flex-col">
                    <div className="text-gray-600 text-sm">Payslip For the Month</div>
                    <div className="text-xl font-bold">May 2025</div>
                </div>
            </div>

            {/* Employee Summary */}
            <div className="mb-4 flex items-center justify-between border-b pb-5">
                <div className="flex-row">
                    <h2 className="text-sm text-gray-700 mb-4 font-semibold">EMPLOYEE SUMMARY</h2>
                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-3 text-sm">
                            <div className="flex">
                                <span className="w-32 text-gray-500">Employee Name</span>
                                <span className="text-gray-500 mr-2">:</span>
                                <span className="font-medium">Preet Setty</span>
                            </div>
                            <div className="flex">
                                <span className="w-32 text-gray-500">Employee ID</span>
                                <span className="text-gray-500 mr-2">:</span>
                                <span className="font-medium">emp012</span>
                            </div>
                            <div className="flex">
                                <span className="w-32 text-gray-500">Date of Joining</span>
                                <span className="text-gray-500 mr-2">:</span>
                                <span className="font-medium">21-09-2014</span>
                            </div>
                            <div className="flex">
                                <span className="w-32 text-gray-500">Pay Period</span>
                                <span className="text-gray-500 mr-2">:</span>
                                <span className="font-medium">May 2025</span>
                            </div>
                            <div className="flex">
                                <span className="w-32 text-gray-500">Pay Date</span>
                                <span className="text-gray-500 mr-2">:</span>
                                <span className="font-medium">31/05/2025</span>
                            </div>
                        </div>   
                    </div>
                </div>
                <div className="w-[40%] rounded-lg border-2 overflow-hidden">
                    <div className="w-full h-full ">
                        <div className="w-full p-6 bg-green-50">
                            <div className="flex flex-col space-y-1 items-start justify-start rounded-s px-4 border-s-2 border-green-400">
                                <div className="text-xl font-bold text-gray-800">₹97,870.00</div>
                                <div className="text-sm font-normal text-gray-400">Total Net Pay</div>
                            </div>
                        </div>
                        <div className="space-y-2 px-6 py-4 text-sm">
                            <div className="flex space-x-10">
                                <span className="text-gray-500">Paid Days</span>
                                <span className="font-medium">: 28</span>
                            </div>
                            <div className="flex space-x-10">
                                <span className="text-gray-500">LOP Days</span>
                                <span className="font-medium">: 3</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* PF and UAN */}
            <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
                <div className="space-y-3">
                    <div className="flex">
                        <span className="w-32 text-gray-500">PF A/C Number</span>
                        <span className="text-gray-500 mr-2">:</span>
                        <span className="font-medium">AA/AAA/0000000/000/0000000</span>
                    </div>
                </div>
                <div className="space-y-3">
                    <div className="flex">
                        <span className="w-32 text-gray-500">UAN</span>
                        <span className="text-gray-500 mr-2">:</span>
                        <span className="font-medium">101010101010</span>
                    </div>
                    <div className="flex">
                        <span className="w-32 text-gray-500">ESI Number</span>
                        <span className="text-gray-500 mr-2">:</span>
                        <span className="font-medium">1234567890</span>
                    </div>
                </div>
            </div>

            {/* Earnings and Deductions Table */}
            <div className="grid grid-cols-2 gap-8 mb-8 p-3 rounded-lg border-2 text-xs">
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
            <div className="bg-white border-2 rounded-lg mb-6 text-sm overflow-hidden">
                <div className="flex">
                    <div className="space-y-1 w-[85%] p-3">
                        <h3 className="font-semibold text-gray-800">TOTAL NET PAYABLE</h3>
                        <p className="text-gray-500 text-xs">Gross Earnings - Total Deductions</p>
                    </div>
                    <div className="text-sm flex-1 font-bold text-gray-800 bg-green-50 flex items-center justify-center p-3">₹97,870.00</div>
                </div>
            </div>

            {/* Amount in Words */}
            <div className="text-right text-black text-xs border-b-2 pb-5">
                <span className="font-normal text-gray-500">Amount In Words :</span> Indian Rupee Ninety-Seven Thousand Eight Hundred Seventy Only
            </div>
            <div className="w-full flex items-center justify-center text-gray-500 pt-5 text-xs">
                -- This is a system-generated document. --
            </div>
        </div>
    );
}

export default ElegantTemplate;
