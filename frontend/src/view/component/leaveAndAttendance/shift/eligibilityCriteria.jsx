import { Plus, TrashIcon } from "@phosphor-icons/react";
import { useRef, useEffect } from "react";

function EligibilityCriteria({formData, toggleDropdown, handleCriteriaChange, removeCriteria, showDropdown, addCriteria}) {
    const fieldOptions = ['Locations', 'Departments', 'Designations', 'Employee Groups'];
    const operatorOptions = ['is', 'is not', 'contains', 'does not contain'];
    
    // Refs untuk setiap dropdown
    const dropdownRefs = useRef({});

    // Handle click outside untuk menutup dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Cek apakah click berada di luar semua dropdown yang aktif
            const activeDropdowns = Object.keys(showDropdown).filter(key => showDropdown[key]);
            
            for (const dropdownKey of activeDropdowns) {
                const dropdownElement = dropdownRefs.current[dropdownKey];
                if (dropdownElement && !dropdownElement.contains(event.target)) {
                    // Jika click di luar dropdown yang aktif, tutup semua dropdown
                    const closeEvent = { target: { closest: () => null } };
                    if (!event.target.closest('.dropdown-content')) {
                        // Tutup dropdown jika tidak mengklik dropdown content
                        Object.keys(showDropdown).forEach(key => {
                            if (showDropdown[key]) {
                                toggleDropdown(key);
                            }
                        });
                        break;
                    }
                }
            }
        };

        if (Object.values(showDropdown).some(Boolean)) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showDropdown, toggleDropdown]);

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                Eligibility criteria
            </label>
            <p className="text-sm text-gray-600 mb-4">
                Select the shift eligibility criteria. To assign this shift to eligible employees, go to Operations &gt; Employee Shift Mapping &gt; Assign Shift
            </p>

            <div className="space-y-3">
                {formData.eligibilityCriteria.map((criteria, index) => (
                    <div key={index} className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                        {/* Field Dropdown */}
                        <div 
                            className="relative" 
                            ref={el => dropdownRefs.current[`field-${index}`] = el}
                        >
                            <button
                                type="button"
                                onClick={() => toggleDropdown(`field-${index}`)}
                                className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm min-w-[120px] text-left flex items-center justify-between hover:bg-gray-50"
                            >
                                {criteria.field}
                                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {showDropdown[`field-${index}`] && (
                                <div className="dropdown-content absolute z-20 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg">
                                    {fieldOptions.map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => handleCriteriaChange(index, 'field', option)}
                                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 first:rounded-t-lg last:rounded-b-lg"
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Operator Dropdown - DIPERBAIKI */}
                        <div 
                            className="relative"
                            ref={el => dropdownRefs.current[`operator-${index}`] = el}
                        >
                            <button
                                type="button"
                                onClick={() => toggleDropdown(`operator-${index}`)}
                                className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm min-w-[100px] text-left flex items-center justify-between hover:bg-gray-50"
                            >
                                {criteria.operator}
                                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>
                            {showDropdown[`operator-${index}`] && (
                                <div className="dropdown-content absolute z-20 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg">
                                    {operatorOptions.map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => handleCriteriaChange(index, 'operator', option)}
                                            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 first:rounded-t-lg last:rounded-b-lg"
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Value Input */}
                        <input
                            type="text"
                            placeholder="Select"
                            value={criteria.value}
                            onChange={(e) => handleCriteriaChange(index, 'value', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />

                        {/* Remove Button */}
                        {formData.eligibilityCriteria.length > 1 && (
                            <button
                                type="button"
                                onClick={() => removeCriteria(index)}
                                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            >
                                <TrashIcon size={16} />
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {/* Add Criteria Button */}
            <button
                type="button"
                onClick={addCriteria}
                className="mt-3 flex items-center space-x-2 text-blue-600 hover:text-blue-700 text-sm"
            >
                <Plus size={16} />
                <span>Add Criteria</span>
            </button>
        </div>
    );
}

export default EligibilityCriteria;