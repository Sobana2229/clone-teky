import { ArrowDown, CaretDown, DotsThree, Funnel, WarningCircle, X } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import organizationStoreManagements from "../../store/tdPayroll/setting/organization";
import Select from "react-select";
import CustomOption from "./customOption";
import leaveAndAttendanceStoreManagements from "../../store/tdPayroll/setting/leaveAndAttendance";
import { EmployeeHeadersoptionFilter } from "../../../data/dummy";

function FilterPage({filterFor, addData, setFilter=undefined, filter={}}) {
    const { 
        designationOptions, 
        departementOptions,  
        fetchOrganizationSetting, 
    } = organizationStoreManagements();
    const { 
        fetchWorkLocationOptions,
        workLocationOptions 
    } = leaveAndAttendanceStoreManagements();
    const [isOpen, setIsOpen] = useState(false);
    const options = filterFor === "employee" 
        ? EmployeeHeadersoptionFilter 
        : [];

    useEffect(() => {
        if(designationOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("designation", access_token, false, null, true);
        }
    }, []);

    useEffect(() => {
        if(departementOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("departement", access_token, false, null, true);
        }
    }, []);
    
    useEffect(() => {
        if(!Array.isArray(workLocationOptions) || workLocationOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchWorkLocationOptions(access_token);
        }
    }, []);  

    const getSelectedValue = (options, valueKey) => {
        if (!filter[valueKey] || !Array.isArray(options)) return null;
        return options.find(option => option.value === filter[valueKey]) || null;
    };

    const handleWorkLocationSelect = async (selectedOption) => {
        setFilter(prev => ({
            ...prev,
            workLocationUuid: selectedOption.value
        }))
    };

    const handleDesignationSelect = async (selectedOption) => {
        setFilter(prev => ({
            ...prev,
            designationUuid: selectedOption.value
        }))
    };

    const handleDepartementSelect = async (selectedOption) => {
        setFilter(prev => ({
            ...prev,
            departementUuid: selectedOption.value
        }))
    };

    const handleOptionSelect = (value) => {
        setFilter(prev => ({
            ...prev,
            status: value
        }))
        setIsOpen(false);
    };
    return (
        <div className="w-full bg-white border-b pt-2 border-gray-200">
            <div className="flex items-center justify-between p-4">
                {/* filter old */}
                <div className="relative">
                    <div 
                        className="flex items-center space-x-2 cursor-pointer"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        <h2 className="text-lg font-medium text-gray-800 capitalize">
                            {filter?.status} {filterFor}
                        </h2>
                        <CaretDown 
                            weight="fill" 
                            className={`text-lg transition-transform duration-200 ${
                                isOpen ? "rotate-180" : ""
                            }`} 
                        />
                    </div>
                    {isOpen && (
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10">
                            {options?.map((option) => (
                                <div
                                    key={option.value}
                                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer capitalize"
                                    onClick={() => handleOptionSelect(option.value)}
                                >
                                    {option.label}
                                </div>
                            ))}
                        </div>
                    )}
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
            <div className="flex items-center w-full p-4 border-t border-gray-200">
                <span className="text-sm text-gray-500 mr-4">FILTER BY :</span>
                
                <div className="flex w-[60%] space-x-4">
                    <div className="relative w-[30%] flex items-center">
                        <Select
                            options={workLocationOptions}
                            onChange={handleWorkLocationSelect}
                            value={getSelectedValue(workLocationOptions, 'workLocationUuid')}
                            className='w-full bg-transparent border focus:ring-0 outline-none text-sm rounded-lg'
                            classNames={{
                                control: () =>
                                    "!rounded-none !rounded-lg !border !border-gray-300 !bg-white !shadow-none !h-full",
                                valueContainer: () => "!px-2 !py-1",
                                indicatorsContainer: () => "!px-1",
                            }}
                            styles={{
                                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                            }}
                            components={{ 
                                Option: (props) => (
                                    <CustomOption 
                                    props={props} 
                                    onCreateNew={() => setModalWorkLocations(true)}
                                    createNewLabel="New Work Location"
                                    />
                                )
                            }}
                            menuPortalTarget={document.body}
                            filterOption={(option, rawInput) => {
                                if (option.value === "create-new-data") {
                                    return true;
                                }
                                if (!option.label || typeof option.label !== 'string') {
                                    return false;
                                }
                                return option.label.toLowerCase().includes(rawInput.toLowerCase());
                            }}
                        />
                    </div>
                    
                    <div className="relative w-[30%] flex items-center">
                        <Select
                            options={designationOptions}
                            onChange={handleDesignationSelect}
                            value={getSelectedValue(designationOptions, 'designationUuid')}
                            className='w-full bg-transparent border focus:ring-0 outline-none text-sm rounded-lg'
                            classNames={{
                                control: () =>
                                "!rounded-none !rounded-lg !border !border-gray-300 !bg-white !shadow-none !h-full",
                                valueContainer: () => "!px-2 !py-1",
                                indicatorsContainer: () => "!px-1",
                            }}
                            styles={{
                                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                            }}
                            components={{ 
                                Option: (props) => (
                                <CustomOption 
                                    props={props} 
                                    onCreateNew={() => setModalDesignation(true)}
                                    createNewLabel="New Designation"
                                />
                                )
                            }}
                            menuPortalTarget={document.body}
                            filterOption={(option, rawInput) => {
                                if (option.value === "create-new-data") {
                                return true;
                                }
                                return option.label.toLowerCase().includes(rawInput.toLowerCase());
                            }}
                            />
                    </div>
                    
                    <div className="relative w-[30%] flex items-center">
                        <Select
                            options={departementOptions}
                            onChange={handleDepartementSelect}
                            value={getSelectedValue(departementOptions, 'departementUuid')}
                            className='w-full bg-transparent border focus:ring-0 outline-none text-sm rounded-lg'
                            classNames={{
                                control: () =>
                                "!rounded-none !rounded-lg !border !border-gray-300 !bg-white !shadow-none !h-full",
                                valueContainer: () => "!px-2 !py-1",
                                indicatorsContainer: () => "!px-1",
                            }}
                            styles={{
                                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                            }}
                            components={{ 
                                Option: (props) => (
                                <CustomOption 
                                    props={props} 
                                    onCreateNew={() => setModalDepartement(true)}
                                    createNewLabel="New Departement"
                                />
                                )
                            }}
                            menuPortalTarget={document.body}
                            filterOption={(option, rawInput) => {
                                if (option.value === "create-new-data") {
                                return true;
                                }
                                return option.label.toLowerCase().includes(rawInput.toLowerCase());
                            }}
                        />
                    </div>
                    
                    <div className="relative w-[100px] flex items-center text-blue-600">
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