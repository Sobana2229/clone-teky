import { useEffect } from "react";
import { X } from "@phosphor-icons/react";
import { applicableToOptions } from "../../../../../data/dummy";
import organizationStoreManagements from "../../../../store/tdPayroll/setting/organization";

function Applicable({formData, setFormData, setShowDropdown, showDropdown, handleDropdownSelect, setShowSelectDropdown, selectDropdownRef, showSelectDropdown, dropdownRef}) {
    const { 
        departementOptions, 
        fetchOrganizationSetting, 
        employmentTypeOptions,
        shiftOptions,
        employeeOptions
    } = organizationStoreManagements();

    useEffect(() => {
        if(departementOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("departement", access_token, false, null, true);
        }
    }, []);

    useEffect(() => {
        if(employmentTypeOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("employee-type", access_token, false, null, true);
        }
    }, []);

    useEffect(() => {
        if(shiftOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("shift", access_token, false, null, true);
        }
    }, []);

    useEffect(() => {
        if(employeeOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("employee", access_token, false, null, true);
        }
    }, []);

    const ensureArray = (value) => Array.isArray(value) ? value : [];
    const getDisplayText = (item) => {
        if (typeof item === 'string') return item;
        if (typeof item === 'object' && item !== null) {
            return item.label || item.name || item.value || String(item);
        }
        return String(item || '');
    };

    const getValue = (item) => {
        if (typeof item === 'string') return item;
        if (typeof item === 'object' && item !== null) {
            return item.value || item.id || item.name || String(item);
        }
        return String(item || '');
    };

    const getOptionsForApplicable = () => {
        switch(formData?.applicableTo) {
            case 'Department':
                return departementOptions || [];
            case 'Shift':
                return shiftOptions || [];
            case 'Employment Type':
                return employmentTypeOptions || [];
            case 'User':
                return employeeOptions || [];
            default:
                return [];
        }
    };
    const currentOptions = getOptionsForApplicable();
    
    const handleApplicableToSelect = (field, value) => {
        if (field === 'applicableTo' && formData?.applicableTo !== value) {
            setFormData(prev => ({
                ...prev,
                applicableTo: value,
                selectValue: []
            }));
        } else {
            handleDropdownSelect(field, value);
        }
        setShowDropdown(false);
    };

    const handleValueSelect = (selectedOption) => {
        const currentValues = ensureArray(formData?.selectValue);
        const selectedValue = getValue(selectedOption);
        
        const isAlreadySelected = currentValues.some(item => 
            getValue(item) === selectedValue
        );
        
        if (!isAlreadySelected) {
            const newValues = [...currentValues, selectedOption];
            setFormData(prev => ({
                ...prev,
                selectValue: newValues
            }));
        }
    };

    const removeSelectedValue = (valueToRemove) => {
        const currentValues = ensureArray(formData?.selectValue);
        const removeValue = getValue(valueToRemove);
        
        const newValues = currentValues.filter(item => 
            getValue(item) !== removeValue
        );
        setFormData(prev => ({
            ...prev,
            selectValue: newValues
        }));
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
                Applicable to <span className="text-red-500">*</span>
            </label>
            <div className="flex space-x-3 items-start">
                <div className="relative" ref={dropdownRef}>
                    <button
                        type="button"
                        onClick={() => setShowDropdown(!showDropdown)}
                        className="bg-gray-100 border border-gray-300 rounded-md px-4 py-2 text-left focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[120px]"
                    >
                        {formData?.applicableTo || 'Select type'}
                        <svg className="inline ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                    {showDropdown && (
                        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto">
                            {applicableToOptions.map((option) => (
                                <div
                                    key={option}
                                    onClick={() => handleApplicableToSelect('applicableTo', option)}
                                    className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-50"
                                >
                                    {getDisplayText(option)}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <span className="flex items-center text-gray-600 mt-2">is</span>

                <div className="relative flex-1" ref={selectDropdownRef}>
                    {/* Selected Values Display */}
                    <div 
                        className="min-h-[40px] px-3 py-2 border border-gray-300 rounded-md bg-white cursor-pointer flex flex-wrap gap-2 items-center"
                        onClick={() => setShowSelectDropdown(!showSelectDropdown)}
                    >
                        {ensureArray(formData?.selectValue).length > 0 ? (
                            ensureArray(formData?.selectValue).map((selectedItem, index) => (
                                <span 
                                    key={`selected-${index}-${getValue(selectedItem)}`}
                                    className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-blue-100 text-blue-800"
                                >
                                    {getDisplayText(selectedItem)}
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            removeSelectedValue(selectedItem);
                                        }}
                                        className="ml-1 hover:text-blue-600"
                                    >
                                        <X size={12} />
                                    </button>
                                </span>
                            ))
                        ) : (
                            <span className="text-gray-400 text-sm">
                                Select {formData?.applicableTo?.toLowerCase() || 'options'}
                            </span>
                        )}
                        <svg className="w-4 h-4 ml-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                    
                    {/* Dropdown Options */}
                    {showSelectDropdown && (
                        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto">
                            {currentOptions?.length > 0 ? (
                                currentOptions?.map((option, index) => {
                                    const optionValue = getValue(option);
                                    const isSelected = ensureArray(formData?.selectValue).some(item => 
                                        getValue(item) === optionValue
                                    );
                                    
                                    return (
                                        <div
                                            key={`option-${index}-${optionValue}`}
                                            onClick={() => handleValueSelect(option)}
                                            className={`cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-50 ${
                                                isSelected ? 'bg-gray-100 text-gray-400' : ''
                                            }`}
                                        >
                                            {getDisplayText(option)} {isSelected && '✓'}
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="px-3 py-2 text-sm text-gray-500">
                                    {formData?.applicableTo === 'Department' 
                                        ? 'No departments available' 
                                        : `No ${formData?.applicableTo?.toLowerCase() || 'options'} available`
                                    }
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Applicable;
