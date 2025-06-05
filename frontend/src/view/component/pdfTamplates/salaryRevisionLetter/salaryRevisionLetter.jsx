import { useRef } from "react";

function SalaryRevisionLetter() {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md text-sm text-gray-800">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-lg font-semibold">emaar2</h2>
                    <p className="text-xs text-gray-600 leading-snug">
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum
                        has been the industry's standard dummy text ever since the 1500s, when an unknown
                        printer took a galley of type and scrambled it to make address 2 chennai Tamil Nadu
                        600008 India
                    </p>
                </div>
                <div>
                    <img
                        src="https://placekitten.com/100/100"
                        alt="Profile"
                        className="w-16 h-16 object-cover rounded"
                    />
                </div>
            </div>

            <hr className="my-4" />

            <h1 className="text-2xl font-bold mb-4">SALARY REVISION LETTER</h1>

            <div className="flex justify-between items-center text-sm mb-6">
                <p className="font-medium">Dear Preet Setty</p>
                <p><span className="font-medium">Date:</span> <span className="font-bold">05/06/2025</span></p>
            </div>

            <p className="mb-6">
                We are pleased to inform you that your salary has been revised with effect from <strong>January, 2025</strong>.
                Your revised salary stands as per the break-up given below:
            </p>

            <table className="w-full text-sm border border-gray-300 mb-6">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="text-left p-2 border border-gray-300">EARNINGS</th>
                        <th className="text-left p-2 border border-gray-300">MONTHLY AMOUNT</th>
                        <th className="text-left p-2 border border-gray-300">ANNUAL AMOUNT</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="p-2 border border-gray-300">Basic</td>
                        <td className="p-2 border border-gray-300">₹60,000.00</td>
                        <td className="p-2 border border-gray-300">₹7,20,000.00</td>
                    </tr>
                    <tr>
                        <td className="p-2 border border-gray-300">House Rent Allowance</td>
                        <td className="p-2 border border-gray-300">₹60,000.00</td>
                        <td className="p-2 border border-gray-300">₹7,20,000.00</td>
                    </tr>
                    <tr>
                        <td className="p-2 border border-gray-300">Conveyance Allowance</td>
                        <td className="p-2 border border-gray-300">₹0.00</td>
                        <td className="p-2 border border-gray-300">₹0.00</td>
                    </tr>
                    <tr>
                        <td className="p-2 border border-gray-300">Fixed Allowance</td>
                        <td className="p-2 border border-gray-300">₹0.00</td>
                        <td className="p-2 border border-gray-300">₹0.00</td>
                    </tr>
                    <tr>
                        <td className="p-2 border border-gray-300">Bonus</td>
                        <td className="p-2 border border-gray-300">₹0.00</td>
                        <td className="p-2 border border-gray-300">₹0.00</td>
                    </tr>
                    <tr className="font-bold">
                        <td className="p-2 border border-gray-300">TOTAL CTC</td>
                        <td className="p-2 border border-gray-300">₹1,20,000.00</td>
                        <td className="p-2 border border-gray-300">₹14,40,000.00</td>
                    </tr>
                </tbody>
            </table>

            <p className="leading-relaxed">
                All other terms and conditions of your employment remain the same as mentioned in your offer letter
                and subsequent appraisal letters. The management is looking forward to your continued good performance
                and support. <strong>Wishing you and your family a great year ahead.</strong>
            </p>
        </div>
    );
}

export default SalaryRevisionLetter;
