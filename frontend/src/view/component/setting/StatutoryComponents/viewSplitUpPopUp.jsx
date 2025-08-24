function ViewSplitUpPopUp({ setShowSplitup, isEmployee=false, subComponents }) {
    return (
        <div className="absolute top-6 -right-[100%] z-10 bg-white border border-gray-200 rounded-lg shadow-lg p-4 w-[120%]">
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-700">CONTRIBUTION RATE</span>
                <button 
                    onClick={() => setShowSplitup(false)}
                    className="text-gray-400 hover:text-gray-600 text-lg font-semibold">
                    ×
                </button>
            </div>
            
            <div className="space-y-4">
                <div className="flex justify-between items-center text-xs font-medium text-gray-700 pb-2 border-b border-gray-200">
                    <span>SUB COMPONENTS</span>
                    <span>{isEmployee ? "EMPLOYEE'S CONTRIBUTION" : "EMPLOYER'S CONTRIBUTION"}</span>
                </div>
                {subComponents?.map((el, indx) => {
                    return(
                        <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-700">{el?.salaryGroup}</span>
                            </div>
                            <span className="text-xs font-medium text-gray-900">{el?.contributionRate}</span>
                        </div>
                    )
                })}
            </div>
        </div>
    );
}
export default ViewSplitUpPopUp
