import { ArrowDown, CaretDown, DotsThree, Funnel, WarningCircle, X } from "@phosphor-icons/react";

function FilterPage({filterFor, addData}) {
  return (
    <div className="w-full bg-white border-b pt-2 border-gray-200">
        <div className="flex items-center justify-between p-4">
            {/* filter old */}
            <div className="flex items-center space-x-2">
                <h2 className="text-lg font-medium text-gray-800 capitalize">Active {filterFor}</h2>
                <CaretDown weight="fill" className="text-lg" />
            </div>
            
            <div className="flex items-center space-x-5">
                {filterFor === "employee" &&(
                    <div className="flex items-center text-orange-500 space-x-3">
                        <WarningCircle className="text-lg" />
                        <span>You have 1 incomplete {filterFor}.</span>
                        <button className="text-blue-600 hover:underline">View</button>
                    </div>
                )}

                <div className="flex items-center justify-center space-x-3">
                    <div className="flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 relative rounded-md">
                        <button onClick={
                            ()=> {
                                addData()
                            }}
                        className="px-4 py-2"
                        >
                            <p className="capitalize">Add {filterFor}</p>
                        </button>
                    </div>
                    
                    <button className="text-gray-500 hover:bg-gray-100 p-1 rounded-md border">
                        <DotsThree className="text-3xl" />
                    </button>
                    
                    <button className="text-gray-500 hover:bg-gray-100 p-2 rounded-md border">
                        <Funnel className="text-xl" />
                    </button>
                </div>
            </div>
        </div>
        {/* filter old */}
        <div className="flex items-center p-4 border-t border-gray-200">
            <span className="text-sm text-gray-500 mr-4">FILTER BY :</span>
            
            <div className="flex space-x-4">
                <div className="relative flex items-center text-gray-600 border border-gray-300 rounded px-3 py-1">
                    <span>Select Work Location</span>
                    <ArrowDown className="ml-2 h-4 w-4" />
                </div>
                
                <div className="relative flex items-center text-gray-600 border border-gray-300 rounded px-3 py-1">
                    <span>Select Department</span>
                    <ArrowDown className="ml-2 h-4 w-4" />
                </div>
                
                <div className="relative flex items-center text-gray-600 border border-gray-300 rounded px-3 py-1">
                    <span>Select Designation</span>
                    <ArrowDown className="ml-2 h-4 w-4" />
                </div>
                
                <div className="relative flex items-center text-blue-600">
                    <span>More Filters</span>
                </div>
            </div>
            
            <div className="ml-auto">
                <button className="text-gray-500 hover:bg-gray-100 p-1 rounded-full">
                    <X className="h-5 w-5" />
                </button>
            </div>
        </div>
    </div>
  );
}

export default FilterPage;