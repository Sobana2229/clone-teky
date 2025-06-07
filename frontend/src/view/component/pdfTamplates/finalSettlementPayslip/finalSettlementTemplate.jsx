import { useRef } from "react";

function FinalSettlementTemplate() {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md text-sm text-gray-800">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="text-xl font-semibold">emaar2</h1>
                    <p className="text-xs max-w-md">
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry...
                        address 2 chennai Tamil Nadu 600008 India
                    </p>
                </div>
                <img src="https://placekitten.com/100/100" alt="Company Logo" className="w-20 h-20 object-cover rounded" />
            </div>

            <h2 className="text-center font-bold underline mb-4">FULL AND FINAL SETTLEMENT</h2>

            {/* PAY SUMMARY */}
            <div className="grid grid-cols-2 gap-y-1 mb-6 text-sm">
                <div>Employee Name: <span className="font-medium">Preet Setty</span></div>
                <div>Employee ID: <span className="font-medium">emp012</span></div>
                <div>Designation: <span className="font-medium">Software Engineer</span></div>
                <div>Bank Account No: <span className="font-medium">101010101010101</span></div>
                <div>Date of Joining: <span className="font-medium">21-09-2014</span></div>
                <div>PF A/C Number: <span className="font-medium">AA/AAA/0000000/000/0000000</span></div>
                <div>Pay Period: <span className="font-medium">May 2025</span></div>
                <div>UAN: <span className="font-medium">101010101010</span></div>
                <div>Final Settlement Date: <span className="font-medium">31/05/2025</span></div>
                <div>Paid Days: <span className="font-medium">28</span></div>
                <div>ESI Number: <span className="font-medium">1234567890</span></div>
                <div>LOP Days: <span className="font-medium">3</span></div>
            </div>

            {/* EARNINGS TABLE */}
            <table className="w-full text-left border-t border-b text-sm mb-6">
                <thead>
                    <tr className="border-b bg-gray-100">
                        <th className="py-2">EARNINGS</th>
                        <th>AMOUNT</th>
                        <th>YTD</th>
                        <th className="pl-4">DEDUCTIONS</th>
                        <th>AMOUNT</th>
                        <th>YTD</th>
                    </tr>
                </thead>
                <tbody>
                    <tr className="border-b">
                        <td>Basic</td><td>₹60,000.00</td><td>₹1,20,000.00</td>
                        <td className="pl-4">Income Tax</td><td>₹22,130.00</td><td>₹2,65,554.00</td>
                    </tr>
                    <tr className="border-b">
                        <td>House Rent Allowance</td><td>₹60,000.00</td><td>₹1,20,000.00</td>
                        <td className="pl-4"></td><td></td><td></td>
                    </tr>
                    <tr className="border-b">
                        <td>Conveyance Allowance</td><td>₹0.00</td><td>₹0.00</td>
                        <td className="pl-4"></td><td></td><td></td>
                    </tr>
                    <tr className="border-b">
                        <td>Fixed Allowance</td><td>₹0.00</td><td>₹0.00</td>
                        <td className="pl-4"></td><td></td><td></td>
                    </tr>
                    <tr className="border-b">
                        <td>Bonus</td><td>₹0.00</td><td>₹0.00</td>
                        <td className="pl-4"></td><td></td><td></td>
                    </tr>
                    <tr className="border-b">
                        <td>Commission</td><td>₹0.00</td><td>₹0.00</td>
                        <td className="pl-4"></td><td></td><td></td>
                    </tr>
                    <tr>
                        <td>Leave Encashment</td><td>₹0.00</td><td>₹0.00</td>
                        <td className="pl-4"></td><td></td><td></td>
                    </tr>
                </tbody>
                <tfoot className="font-semibold">
                    <tr className="border-t">
                        <td>Gross Earnings</td><td colSpan={2}>₹1,20,000.00</td>
                        <td className="pl-4">Total Deductions</td><td colSpan={2}>₹22,130.00</td>
                    </tr>
                </tfoot>
            </table>

            {/* NET PAY */}
            <div className="mb-6">
                <div className="flex justify-between">
                    <span className="font-semibold">NET PAY</span>
                    <span>₹97,870.00</span>
                </div>
                <p className="text-center text-base font-bold mt-2">
                    Total Net Payable ₹97,870.00 (Indian Rupee Ninety-Seven Thousand Eight Hundred Seventy Only)
                </p>
                <p className="text-center text-xs mt-1 text-gray-500">
                    **Total Net Payable = (Gross Earnings - Total Deductions)
                </p>
            </div>

            {/* DECLARATION */}
            <div className="text-sm mt-8 border-t pt-4">
                <div className="flex justify-between mb-2">
                    <span>Prepared By:</span>
                    <span>Checked By:</span>
                    <span>Authorised By:</span>
                </div>

                <div className="mt-4">
                    <h4 className="font-semibold mb-1">Declaration By the Receiver</h4>
                    <p>
                        I, the undersigned, hereby state that I have received the above said amount as my full and final
                        settlement out of my own free will and choice on tendering my resignation and I assure that I have
                        no grievances, disputes, demands and claims about my legal dues, back wages, reinstatement or
                        reemployment against the company.
                    </p>
                    <div className="mt-6">
                        <span className="font-medium">Employee's Signature:</span>
                    </div>
                </div>
            </div>

            <p className="text-center text-xs mt-8 text-gray-400">
                -- This is a system-generated document. --
            </p>
        </div>
    );
}

export default FinalSettlementTemplate;
