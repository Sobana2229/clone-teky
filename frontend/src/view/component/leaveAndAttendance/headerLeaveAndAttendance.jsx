import { ArrowDown, CalendarBlankIcon, CaretLeftIcon, DotsThree, Funnel, X } from "@phosphor-icons/react";
import { useState } from "react";

function HeaderLeaveAndAttendance({section, addData, handleConfiguration}) {
    const [showFilter, setShowFilter] = useState(false);
    return (
      <div className="w-full bg-white border-b pt-2 border-gray-200">
        <div className="flex items-center justify-between p-2">
          {/* filter old */}
          <button onClick={() => handleConfiguration(section)} className="flex items-center space-x-2">
            <div className="w-6 h-6 flex items-center justify-center bg-blue-200 rounded-full">
              <CaretLeftIcon className="text-base font-bold text-blue-500" />
            </div>
            <h2 className="text-lg font-medium text-gray-800 capitalize">{section}</h2>
          </button>
          
          <div className="flex items-center space-x-5">
            <div className="flex items-center justify-center space-x-3">
              <div className="flex items-center justify-center bg-blue-600 text-white hover:bg-blue-700 relative rounded-md">
                <button onClick={
                  ()=> {
                    addData()
                  }}
                  className="px-4 py-2"
                >
                  <p>Add</p>
                </button>
              </div>
              
              <button className="text-gray-500 hover:bg-gray-100 p-1 rounded-md border">
                <DotsThree className="text-3xl" />
              </button>
              
              <button onClick={() => setShowFilter(!showFilter)} className="text-gray-500 hover:bg-gray-100 p-2 rounded-md border">
                <Funnel className="text-xl" />
              </button>
            </div>
          </div>
        </div>
        
        {showFilter && (
          <div className="flex items-center px-4 py-2 border-t border-gray-200">
            <span className="text-xs text-gray-500 mr-4">FILTER BY :</span>
            
            <div className="flex space-x-4">
              <div className="relative flex items-center text-gray-600 space-x-2 border-r pr-4">
                <CalendarBlankIcon className="h-4 w-4" />
                <span>2025</span>
              </div>

              <div className="relative flex items-center text-gray-600 space-x-2">
                <span>All Location</span>
                <ArrowDown className="h-4 w-4" />
              </div>
            </div>
            
            <div className="ml-auto">
              <button onClick={() => setShowFilter(false)} className="text-gray-500 hover:bg-gray-100 p-1 rounded-full">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
}

export default HeaderLeaveAndAttendance;
  