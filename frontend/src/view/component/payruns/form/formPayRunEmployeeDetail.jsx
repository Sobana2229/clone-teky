import { Pencil } from "@phosphor-icons/react";

function FormPayRunEmployeeDetail({handleView}) {  
  return (
    <div className="h-full space-y-5 overflow-y-auto relative">
        {/* Header with Close Button */}
        <div className="w-full flex justify-between items-center relative p-6 pe-10 bg-blue-50">
            {/* Employee Info */}
            <div className="flex flex-col items-start justify-start space-y-1">
            <h3 className="text-lg font-medium text-blue-600">joko koko jojo</h3>
            <p className="text-sm text-gray-600">Emp. ID: JOKO12</p>
            </div>
            <div className="flex flex-col items-end justify-center space-y-1">
            <span className="text-sm text-gray-600">Net Pay</span>
            <span className="text-2xl font-normal">₹2,083.00</span>
            </div>
            <button onClick={handleView} className="absolute top-3 right-3 font-bold text-gray-400 hover:text-gray-600">X</button>
        </div>

        {/* Payable Days */}
        <div className="w-full h-fit px-6">
            <div className="space-y-5">
            <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Payable Days</span>
                <span className="font-medium">30</span>
            </div>
            {/* Add LOP Button */}
            <button className="text-blue-500 text-sm mb-6 flex items-center gap-1">
                <span>+</span>
                <span>Add LOP</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            </div>
        </div>

        {/* Earnings Section */}
        <div className="w-full h-fit px-6 space-y-2">
            <div className="flex justify-between items-center border-y py-2">
            <h4 className="text-green-600 font-medium">(+) EARNINGS</h4>
            <span className="text-sm text-gray-500">AMOUNT</span>
            </div>
            
            <div className="space-y-3">
            <div className="flex justify-between">
                <span className="text-sm">Basic</span>
                <span className="font-medium">₹1,042.00</span>
            </div>
            <div className="flex justify-between">
                <span className="text-sm">House Rent Allowance</span>
                <span className="font-medium">₹521.00</span>
            </div>
            <div className="flex justify-between">
                <span className="text-sm">Fixed Allowance</span>
                <span className="font-medium">₹520.00</span>
            </div>
            </div>

            <button className="text-blue-500 text-sm mt-3 flex items-center gap-1">
            <span>+</span>
            <span>Add Earning</span>
            </button>
        </div>

        {/* Deductions Section */}
        <div className="w-full h-fit px-6 space-y-2">
            <div className="flex justify-between items-center border-y py-2">
            <h4 className="text-red-600 font-medium">(-) DEDUCTIONS</h4>
            <span className="text-sm text-gray-500">AMOUNT</span>
            </div>
            
            {/* Benefits Subsection */}
            <div className="space-y-3">
            <h5 className="font-medium text-gray-800">Benefits</h5>
            
            <div className="space-y-2 ml-4">
                <div className="space-y-1">
                <div className="flex justify-between">
                    <span className="text-sm">EPF Contribution</span>
                    <span className="font-medium">₹66.00</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-xs text-gray-500 ml-4">Employer Contribution: ₹66.00</span>
                </div>
                </div>
                
                <div className="space-y-1">
                <div className="flex justify-between">
                    <span className="text-sm">Employee State Insurance</span>
                    <span className="font-medium">₹6.00</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-xs text-gray-500 ml-4">Employer Contribution: ₹25.00</span>
                </div>
                </div>
            </div>
            </div>

            {/* Taxes Subsection */}
            <div className="space-y-3 pt-4">
            <h5 className="font-medium text-gray-800">Taxes</h5>
            
            <div className="space-y-2 ml-4">
                <div className="flex justify-between">
                <span className="text-sm">Income Tax</span>
                <div className="flex space-x-2">
                    <span className="font-medium">₹0.00</span>
                    <button className="text-gray-400 hover:text-gray-600">
                    <Pencil />
                    </button>
                </div>
                </div>
                
                <div className="flex justify-between">
                <span className="text-sm">TN Professional Tax</span>
                <span className="font-medium pe-[6%]">₹0.00</span>
                </div>
            </div>
            </div>
        </div>

        {/* Net Pay Section */}
        <div className="w-full h-fit space-y-2">
            <div className="bg-gray-100 px-6 py-3">
            <div className="flex justify-between items-center">
                <span className="font-bold text-lg">NET PAY</span>
                <span className="text-xl font-bold">₹689.00</span>
            </div>
            </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex space-x-5 p-5 absolute bottom-0 right-0 z-30 border-t">
            <button onClick={handleView} className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md font-medium">
            Save
            </button>
            <button onClick={handleView} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-md font-medium">
            Cancel
            </button>
        </div>
    </div>
  );
}

export default FormPayRunEmployeeDetail;