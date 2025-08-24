import { useEffect, useRef } from 'react';

function ViewSplitUpPopUp({ setShowSplitup, isEmployee=false, subComponents, isDisplay=false }) {
    const popupRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (popupRef.current && !popupRef.current.contains(event.target)) {
                setShowSplitup(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [setShowSplitup]);

    return (
        <div 
            ref={popupRef}
            className={`absolute z-10 bg-white border border-gray-200 rounded-lg shadow-lg p-4 ${isDisplay ? "w-[300px]" : "w-[120%]"} top-6 -right-[100%]`}
        >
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
                        <div key={indx} className="flex justify-between items-center">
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

export default ViewSplitUpPopUp;