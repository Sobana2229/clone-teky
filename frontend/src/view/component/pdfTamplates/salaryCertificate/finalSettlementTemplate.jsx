import { useRef } from "react";

function SalaryCertificateTamplates() {
    const contentRef = useRef(null);

    return (
        <div ref={contentRef} className="w-full max-w-4xl mx-auto bg-white p-8 font-sans shadow-md text-sm text-gray-800">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-xl font-semibold">emaar2</h1>
                    <p className="text-xs max-w-md">
                        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make address 2 chennai Tamil Nadu 600008 India
                    </p>
                </div>
                <img
                    src="https://placekitten.com/100/100"
                    alt="Company Logo"
                    className="w-20 h-20 object-cover rounded"
                />
            </div>

            {/* Title & Date */}
            <div className="flex justify-between items-center border-b pb-2 mb-4">
                <h2 className="text-xl font-bold uppercase">Salary Certificate</h2>
                <span className="text-sm">Date: <strong>05/06/2025</strong></span>
            </div>

            {/* Body Text */}
            <p className="mb-6 leading-relaxed">
                To Whom it may concern
            </p>
            <p className="mb-6 leading-relaxed">
                This is to certify that <strong>Preet Setty</strong> (Employee ID: <strong>emp012</strong>), residing at <strong>4, City Heights, 6th Avenue, Chennai 600021</strong>, is working at <strong>emaar2</strong> and is earning <strong>₹14,40,000.00</strong> as CTC annually. The salary break-up is as given below:
            </p>

            {/* Table */}
            <table className="w-full text-left border-t border-b text-sm mb-6">
                <thead>
                    <tr className="border-b bg-gray-100">
                        <th className="py-2">EARNINGS</th>
                        <th>MONTHLY AMOUNT</th>
                        <th>ANNUAL AMOUNT</th>
                    </tr>
                </thead>
                <tbody>
                    <tr className="border-b">
                        <td>Basic</td>
                        <td>₹60,000.00</td>
                        <td>₹7,20,000.00</td>
                    </tr>
                    <tr className="border-b">
                        <td>House Rent Allowance</td>
                        <td>₹60,000.00</td>
                        <td>₹7,20,000.00</td>
                    </tr>
                    <tr className="border-b">
                        <td>Conveyance Allowance</td>
                        <td>₹0.00</td>
                        <td>₹0.00</td>
                    </tr>
                    <tr className="border-b">
                        <td>Fixed Allowance</td>
                        <td>₹0.00</td>
                        <td>₹0.00</td>
                    </tr>
                    <tr className="border-b">
                        <td>Bonus</td>
                        <td>₹0.00</td>
                        <td>₹0.00</td>
                    </tr>
                </tbody>
                <tfoot className="font-semibold">
                    <tr className="border-t">
                        <td>TOTAL CTC</td>
                        <td>₹1,20,000.00</td>
                        <td>₹14,40,000.00</td>
                    </tr>
                </tfoot>
            </table>

            {/* Footer */}
            <p className="text-sm leading-relaxed">
                We hereby confirm that all the above details provided are as per our records. This certificate is being issued upon the request of the above employee for whatever legal purpose it may serve them best.
            </p>
        </div>
    );
}

export default SalaryCertificateTamplates;
