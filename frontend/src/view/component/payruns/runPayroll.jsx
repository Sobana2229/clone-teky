import { Info } from "@phosphor-icons/react";
function RunPayroll({setShowForm}) {
  return (
    <div className="w-full h-full flex-col flex items-start justify-start relative p-5 space-y-6">
        <div className="flex items-center justify-center space-x-2">
            <h1 className="font-medium text-xl">Process Pay Run for September 2025</h1>
            <div className="py-0.5 px-3 bg-gray-200 rounded-md capitalize">Draft</div>
        </div>
        <div className="w-1/2 border-s border-gray-500 rounded-md shadow-md p-5 space-y-10">
            <div className="w-full flex items-center justify-between">
                <div className="flex space-x-5">
                    <div className="flex flex-col items-start justify-start pe-10 border-e-2 space-y-1">
                        <p className="font-light">Employees' Net Pay</p>
                        <h3 className="font-medium text-lg">₹2,772.00</h3>
                    </div>
                    <div className="flex flex-col items-start justify-start pe-10 border-e-2 space-y-1">
                        <p className="font-light">Payment Date</p>
                        <h3 className="font-medium text-lg">01/10/2025</h3>
                    </div>
                    <div className="flex flex-col items-start justify-start pe-10 space-y-1">
                        <p className="font-light">No. of Employees</p>
                        <h3 className="font-medium text-lg">2</h3>
                    </div>
                </div>

                <button onClick={() => setShowForm(true)} className="py-2 px-3 bg-blue-500 rounded-md text-white">Create Pay</button>
            </div>
            <div className="flex items-center justify-start space-x-2">
                <Info/>
                <p className="text-sm font-normal">Please approve this payroll on or before 01/10/2025.</p>
            </div>
        </div>
    </div>
  );
}

export default RunPayroll;