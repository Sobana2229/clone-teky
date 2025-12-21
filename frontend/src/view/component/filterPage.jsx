import { ArrowDown, CalendarBlankIcon, CaretDown, CurrencyDollarIcon, DotsThree, Funnel, GitBranch, MapPin, Notification, User, UserCircle, Users, WarningCircle, X, CreditCard, Hash, ListChecks, DotsThreeOutlineVertical, PlusCircle } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import organizationStoreManagements from "../../store/tdPayroll/setting/organization";
import Select from "react-select";
import CustomOption from "./customOption";
import leaveAndAttendanceStoreManagements from "../../store/tdPayroll/setting/leaveAndAttendance";
import { EmployeeHeadersoptionFilter, employeeLoanEarningOptions, employeePageOptions } from "../../../data/dummy";
import employeeStoreManagements from "../../store/tdPayroll/employee";
import loanStoreManagements from "../../store/tdPayroll/loan";
import dayjs from "dayjs";
import PeriodPicker from "./employeePortal/PeriodPicker";
import { useLocation } from "react-router-dom";

// ini ngambil dari page reimbursement employee
const formatPeriodDisplay = (period) => {
    if (!period) return "";
    const date = dayjs(period);
    const year = date.year();
    const month = date.format("MM"); // 01, 02, 03, etc.
    return `${year} - ${month}`;
};

function FilterPage({
    filterFor,
    addData,
    setFilter = undefined,
    filter = {},
    onlyAll = false,
    isAll = false,
    isHeader = true,
    showIncompleteOnly = false,
    setShowIncompleteOnly = undefined,
    activeSection = 'loans',
    handleAddData = null,
    handleEditLoan = null,
    handlePauseLoan = null,
    handleDeleteLoan = null,
    employeeOptions = null,
    handleEmployeeSelect = null,
    selectedEmployeeUuid = ""
}) {
    const { designationOptions, departementOptions, fetchOrganizationSetting, } = organizationStoreManagements();
    const { fetchWorkLocationOptions, workLocationOptions } = leaveAndAttendanceStoreManagements();
    const { getEmployeeOverview, dataEmployeesOptions } = employeeStoreManagements();
    const { getLoan, loanNameOptions } = loanStoreManagements();
    const [isOpen, setIsOpen] = useState(false);
    const options =
        filterFor === "employee" ? 
            EmployeeHeadersoptionFilter : 
            filterFor === "claims" ? 
                EmployeeHeadersoptionFilter :
                filterFor === "leave-approval" ?
                    EmployeeHeadersoptionFilter :
                    [];

    const [isOpenOptions, setIsOpenOptions] = useState(false);
    const dropdownRef = useRef(null);
    const { pathname } = useLocation();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpenOptions(false);
            }
        };
        if (isOpenOptions) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpenOptions]);

    useEffect(() => {
        if(designationOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("designation", access_token, false, null, true);
        }
    }, []);

    useEffect(() => {
        if (!dataEmployeesOptions) {
            const access_token = localStorage.getItem("accessToken");
            getEmployeeOverview(access_token, "employeeOptions");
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

    useEffect(() => {
        if (filterFor === "Loans" || filterFor === "loan-employee-portal") {
            const access_token = localStorage.getItem("accessToken");
            const loanType = activeSection === 'advance-salary' ? 'advance-salary' : 'loans';
            getLoan(access_token, "option", { loanType });
        }
    }, [filterFor, activeSection]);  

    const getSelectedValue = (options, valueKey) => {
        if (!filter[valueKey] || !Array.isArray(options)) return null;
        return options.find(option => option.value === filter[valueKey]) || null;
    };

    const employeeOptionsMapped = Array.isArray(employeeOptions)
        ? employeeOptions.map(opt => ({
            value: opt.uuid,
            label: opt.employeeId ? `${opt.name} (${opt.employeeId})` : opt.name,
            ...opt
        }))
        : [];

    const selectedEmployeeValue = filterFor === "loan-detail"
        ? employeeOptionsMapped.find(opt => opt.value === selectedEmployeeUuid) || null
        : getSelectedValue(employeeOptionsMapped.length ? employeeOptionsMapped : dataEmployeesOptions, 'employeeUuid');

    const toggleDropdown = () => {
        setIsOpenOptions(!isOpenOptions);
    };

    const handleMenuClick = (action) => {
        setIsOpenOptions(false);
    };

    const handleWorkLocationSelect = async (selectedOption) => {
        setFilter(prev => ({
            ...prev,
            workLocationUuid: selectedOption?.value || ""
        }))
    };

    // FIXED: Handle employee selection - untuk employeeUuid
    const handleEmployeeSelectInternal = async (selectedOption) => {
        // If filterFor is loan-detail and custom handler is provided, use it
        if (filterFor === "loan-detail" && handleEmployeeSelect) {
            handleEmployeeSelect(selectedOption?.value || "");
        } else {
            // Otherwise use default filter behavior
            setFilter(prev => ({
                ...prev,
                employeeUuid: selectedOption?.value || ""
            }))
        }
    };

    // FIXED: Handle salary advance selection - untuk isSalaryAdvance
    const handleIsSalaryAdvanceSelect = async (selectedOption) => {
        setFilter(prev => ({
            ...prev,
            isSalaryAdvance: selectedOption?.value || ""
        }))
    };

    // Handle loan name selection
    const handleLoanNameSelect = async (selectedOption) => {
        setFilter(prev => ({
            ...prev,
            loanNameUuid: selectedOption?.value || ""
        }))
    };

    // Handle loan status selection
    const handleLoanStatusSelect = async (selectedOption) => {
        setFilter(prev => ({
            ...prev,
            status: selectedOption?.value || ""
        }))
    };

    // Handle loan number input
    const handleLoanNumberChange = (e) => {
        setFilter(prev => ({
            ...prev,
            loanNumber: e.target.value
        }))
    };

    const handleDesignationSelect = async (selectedOption) => {
        setFilter(prev => ({
            ...prev,
            designationUuid: selectedOption?.value || ""
        }))
    };

    const handleDepartementSelect = async (selectedOption) => {
        setFilter(prev => ({
            ...prev,
            departementUuid: selectedOption?.value || ""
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
        <div className="w-full">
            {isHeader && (
                <div className="flex items-center justify-between p-4 bg-white">
                    {/* filter old */}
                    <div className="relative">
                        <div 
                            className="flex items-center space-x-2 cursor-pointer"
                            onClick={() => setIsOpen(!isOpen)}
                        >
                            <h2 className="text-xl font-medium text-gray-800 capitalize">
                                {onlyAll ? "All" : filter?.status} {filterFor}
                            </h2>
                            {!onlyAll && (
                                <CaretDown 
                                    weight="fill" 
                                    className={`text-lg transition-transform duration-200 ${
                                        isOpen ? "rotate-180" : ""
                                    }`} 
                                />
                            )}
                        </div>
                        {(isOpen && !onlyAll) && (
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
                        <div className="flex items-center justify-center space-x-3">
                            {filterFor == "employee" && (
                                <div className={`flex items-center justify-center text-orange-500 relative rounded-md ${
                                showIncompleteOnly ? 'bg-orange-100' : 'bg-white border border-orange-500'
                                }`}>
                                <button 
                                    className="text-lg flex items-center justify-between"
                                    onClick={() => setShowIncompleteOnly?.(!showIncompleteOnly)} // 🔥 TOGGLE INCOMPLETE
                                >
                                    <p className="px-4 py-2 capitalize">Incomplete Employee</p>
                                    <div className="flex items-center justify-center px-2 py-1 border-l-2 border-l-orange-200">
                                    <CaretDown 
                                        size={20} 
                                        className={`transition-transform ${showIncompleteOnly ? 'rotate-180' : ''}`}
                                    />
                                    </div>
                                </button>
                                </div>
                            )}

                            {filterFor == "Loans" && (
                                <>
                                    <div className="flex items-center text-sm justify-center bg-gray-200 text-gray-600 relative rounded-md">
                                        <button 
                                            onClick={() => {}}
                                            className="px-4 py-2"
                                        >
                                            <p>View Adv Salary Repayment</p>
                                        </button>
                                    </div>

                                    <div className="flex items-center text-sm justify-center bg-blue-600 text-white relative rounded-md">
                                        <button 
                                            onClick={() => {}}
                                            className="px-4 py-2 flex items-center space-x-2"
                                        >
                                            <p>Create Adv Salary</p>
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                                                <path d="M8 5V11M5 8H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                                            </svg>
                                        </button>
                                    </div>

                                    <div className="relative" ref={dropdownRef}>
                                        <button 
                                            onClick={toggleDropdown}
                                            className="text-gray-500 rounded-md border-2 hover:bg-gray-50 p-1"
                                        >
                                            <DotsThree className="text-[32px]" />
                                        </button>

                                        {isOpenOptions && (
                                            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg overflow-hidden shadow-lg border border-gray-200 z-50">
                                                <button
                                                    onClick={() => {}}
                                                    className="w-full px-4 py-3 text-left font-medium hover:bg-blue-td-50 flex items-center space-x-2 transition-colors duration-200 hover:border-l-4 border-blue-600"
                                                >
                                                    <span>Menu Option 1</span>
                                                </button>
                                                <button
                                                    onClick={() => {}}
                                                    className="w-full px-4 py-3 text-left font-medium hover:bg-blue-td-50 flex items-center space-x-2 transition-colors duration-200 hover:border-l-4 border-blue-600"
                                                >
                                                    <span>Menu Option 2</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {filterFor != "Loans" && (
                                <>
                                    <div className="flex items-center text-lg justify-center bg-blue-600 text-white relative rounded-md">
                                        <button onClick={
                                            ()=> {
                                                addData()
                                            }}
                                        className="px-4 py-2"
                                        >
                                            <p className="capitalize">
                                                {
                                                    filterFor == "Loans" ? "Create" : 
                                                    "Add"
                                                } {filterFor}
                                            </p>
                                        </button>
                                    </div>
                                    
                                    <div className="relative" ref={dropdownRef}>
                                        <button 
                                            onClick={toggleDropdown}
                                            className="text-gray-500 rounded-md border-2 hover:bg-gray-50"
                                        >
                                            <DotsThree className="text-[40px]" />
                                        </button>

                                        {isOpenOptions && (
                                            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg overflow-hidden shadow-lg border border-gray-200 z-50">
                                                {employeePageOptions?.map(el => {
                                                    return(
                                                        <button
                                                            key={el}
                                                            onClick={() => handleMenuClick(el)}
                                                            className="w-full px-4 py-3 text-left font-medium hover:bg-blue-td-50 flex items-center space-x-2 transition-colors duration-200 hover:border-l-4 border-blue-600"
                                                        >
                                                            <span>{el}</span>
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
            
            {(filterFor == "Loans" || filterFor == "loan-detail" || filterFor == "loan-employee-portal" || filterFor == "claims" || filterFor == "leave-approval" || filterFor == "employee") && (
                <div className="w-full my-5 px-10"
                >
                    <div 
                    className="flex items-center w-full px-5 py-2 border border-gray-200 bg-white rounded-md"
                    >
                        <span className="text-sm text-gray-500 mr-4">FILTER BY :</span>
                        
                        <div className="flex w-[60%] space-x-4">
                            {/* FILTER EMPLOYEE */}
                            {filterFor == "employee" && (
                                <>
                                    <div className="relative text-gray-500 w-[30%] flex items-center">
                                        <MapPin size={20} />
                                        <Select
                                            options={workLocationOptions}
                                            onChange={handleWorkLocationSelect}
                                            value={getSelectedValue(workLocationOptions, 'workLocationUuid')}
                                            className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                            placeholder="Select Work Location"
                                            classNames={{
                                                control: () =>
                                                    "!rounded-none !rounded-lg !border-none !bg-white !shadow-none !h-full",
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
                                    
                                    <div className="relative text-gray-500 w-[30%] flex items-center">
                                        <GitBranch size={20} />
                                        <Select
                                            options={designationOptions}
                                            onChange={handleDesignationSelect}
                                            value={getSelectedValue(designationOptions, 'designationUuid')}
                                            className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                            placeholder="Select Designation"
                                            classNames={{
                                                control: () =>
                                                "!rounded-none !rounded-lg !border-none !bg-white !shadow-none !h-full",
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
                                    
                                    <div className="relative text-gray-500 w-[30%] flex items-center">
                                        <UserCircle size={20} />
                                        <Select
                                            options={departementOptions}
                                            onChange={handleDepartementSelect}
                                            value={getSelectedValue(departementOptions, 'departementUuid')}
                                            className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                            placeholder="Select Department"
                                            classNames={{
                                                control: () =>
                                                "!rounded-none !rounded-lg !border-none !bg-white !shadow-none !h-full",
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
                                                    createNewLabel="New Department"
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
                                </>
                            )}

                            {/* FILTER REIMBURSEMENT/CLAIMS */}
                            {filterFor == "claims" && (
                                <>  
                                    {/* period calendar date */}
                                    <div 
                                        className="relative text-gray-500 w-[20%] flex items-center"
                                    >
                                        <CalendarBlankIcon size={20} />
                                        <input
                                            placeholder="Select Period"
                                            type="date"
                                            value={filter.period}
                                            name="dateFrom"
                                            onChange={(e) => {
                                                setFilter(prev => ({
                                                    ...prev,
                                                    period: e.target.value
                                                }))
                                            }}
                                            onClick={(e) => e.target.showPicker?.()}
                                            className="
                                                w-full
                                                px-2 
                                                py-2
                                                [&::-webkit-calendar-picker-indicator]:hidden"
                                        />
                                    </div>
                                    
                                    {/* pipe or separator */}
                                    <div className="flex items-center">
                                        <div className="h-8 border-l border-gray-300"></div>
                                    </div>
                                    
                                    {/* employee */}
                                    <div 
                                        className="relative text-gray-500 w-[30%] flex items-center"
                                    >
                                        <User size={20} />
                                        <Select
                                            options={dataEmployeesOptions}
                                            onChange={handleEmployeeSelectInternal}
                                            value={getSelectedValue(dataEmployeesOptions, 'employeeUuid')}
                                            className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                            placeholder="Select an Employee"
                                            classNames={{
                                                control: () =>
                                                    "!rounded-none !rounded-lg !border-none !bg-white !shadow-none !h-full",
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
                                                if (!option.label || typeof option.label !== 'string') {
                                                    return false;
                                                }
                                                return option.label.toLowerCase().includes(rawInput.toLowerCase());
                                            }}
                                        />
                                    </div>
                                </>
                            )}

                            {/* FILTER LEAVE APPROVAL ADMIN */}
                            {filterFor == "leave-approval" && (
                                <>
                                    {/* period calendar date */}
                                    <div
                                        className="relative text-gray-500 w-[22%] flex items-center"
                                    >
                                        <CalendarBlankIcon size={20} />
                                        {/* ngambil dari reimbursement employee portal */}
                                        <PeriodPicker
                                            selectedPeriod={filter.period}
                                            onPeriodSelect={(period) => setFilter(prev => ({ ...prev, period }))}
                                            formatPeriodDisplay={formatPeriodDisplay}
                                        />
                                    </div>

                                    {/* pipe or separator */}
                                    <div className="flex items-center">
                                        <div className="h-8 border-l border-gray-300"></div>
                                    </div>

                                    {/* employee */}
                                    <div
                                        className="relative text-gray-500 w-[30%] flex items-center"
                                    >
                                        <User size={20} />
                                        <Select
                                            options={dataEmployeesOptions}
                                            onChange={handleEmployeeSelectInternal}
                                            value={getSelectedValue(dataEmployeesOptions, 'employeeUuid')}
                                            className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                            placeholder="Select an Employee"
                                            classNames={{
                                                control: () =>
                                                    "!rounded-none !rounded-lg !border-none !bg-white !shadow-none !h-full",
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
                                                if (!option.label || typeof option.label !== 'string') {
                                                    return false;
                                                }
                                                return option.label.toLowerCase().includes(rawInput.toLowerCase());
                                            }}
                                        />
                                    </div>
                                </>
                            )}

                            {/* FILTER LOANS */}
                            {(filterFor == "Loans" || filterFor == "loan-detail" || filterFor == "loan-employee-portal") && (
                                <>
                                    {/* Employee Filter - Only for admin portal */}
                                    {filterFor != "loan-employee-portal" && (
                                        <div className={`relative ${activeSection == "advance-salary" ? "w-[30%]" : "w-[20%]"} flex items-center`}>
                                            <Users size={20} />
                                            <Select
                                                options={filterFor == "loan-detail" ? employeeOptionsMapped : dataEmployeesOptions}
                                                onChange={handleEmployeeSelectInternal}
                                                value={filterFor == "loan-detail" ? selectedEmployeeValue : getSelectedValue(dataEmployeesOptions, 'employeeUuid')}

                                                className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                                placeholder="Employee"
                                                isClearable
                                                classNames={{
                                                    control: () =>
                                                        "!rounded-none !rounded-lg !border-none !bg-white !shadow-none !h-full",
                                                    valueContainer: () => "!px-2 !py-1",
                                                    indicatorsContainer: () => "!px-1",
                                                }}
                                                styles={{
                                                    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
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
                                    )}

                                    {(filterFor != "loan-detail" || filterFor == "loan-employee-portal") && (
                                        <>
                                            {/* Loan Name Filter */}
                                            <div className={`relative ${activeSection == "advance-salary" ? "w-[30%]" : "w-[20%]"} flex items-center`}>
                                                <CreditCard size={20} />
                                                <Select
                                                    options={loanNameOptions?.filter(opt => opt.value !== 'create-new-data')}
                                                    onChange={handleLoanNameSelect}
                                                    value={getSelectedValue(loanNameOptions, 'loanNameUuid')}
                                                    className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                                    placeholder={activeSection === 'advance-salary' ? 'Adv Salary Name' : 'Loan Name'}
                                                    isClearable
                                                    classNames={{
                                                        control: () =>
                                                            "!rounded-none !rounded-lg !border-none !bg-white !shadow-none !h-full",
                                                        valueContainer: () => "!px-2 !py-1",
                                                        indicatorsContainer: () => "!px-1",
                                                    }}
                                                    styles={{
                                                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                                    }}
                                                    menuPortalTarget={document.body}
                                                    filterOption={(option, rawInput) => {
                                                        if (!option.label || typeof option.label !== 'string') {
                                                            return false;
                                                        }
                                                        return option.label.toLowerCase().includes(rawInput.toLowerCase());
                                                    }}
                                                />
                                            </div>

                                            {/* Loan Status Filter */}
                                            <div className={`relative ${activeSection == "advance-salary" ? "w-[30%]" : "w-[20%]"} flex items-center`}>
                                                <ListChecks size={20} />
                                                <Select
                                                    options={[
                                                        { value: 'open', label: 'Open' },
                                                        { value: 'closed', label: 'Closed' },
                                                    ]}
                                                    onChange={handleLoanStatusSelect}
                                                    value={filter?.status ? { value: filter.status, label: filter.status.charAt(0).toUpperCase() + filter.status.slice(1) } : null}
                                                    className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                                    placeholder={activeSection === 'advance-salary' ? 'Adv Salary Status' : 'Loan Status'}
                                                    isClearable
                                                    classNames={{
                                                        control: () =>
                                                            "!rounded-none !rounded-lg !border-none !bg-white !shadow-none !h-full",
                                                        valueContainer: () => "!px-2 !py-1",
                                                        indicatorsContainer: () => "!px-1",
                                                    }}
                                                    styles={{
                                                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                                    }}
                                                    menuPortalTarget={document.body}
                                                />
                                            </div>

                                            {/* Loan Number Filter */}
                                            <div className="relative w-[20%] flex items-center bg-white">
                                                <Hash size={20} className=" text-gray-500" />
                                                <input
                                                    type="text"
                                                    value={filter?.loanNumber || ""}
                                                    onChange={handleLoanNumberChange}
                                                    placeholder={activeSection === 'advance-salary' ? 'Adv Salary Number' : 'Loan Number'}
                                                    className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-lg border-none"
                                                />
                                                {/* pipe or separator */}
                                                <div className="flex items-center">
                                                    <div className="h-6 border-l border-gray-300"></div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </>
                            )}

                            {/* FILTER LOANS */}
                            {(filterFor == "claims") && (
                                <>
                                    <div className={`relative ${activeSection == "advance-salary" ? "w-[30%]" : "w-[20%]"} flex items-center`}>
                                        <ListChecks size={20} />
                                        <Select
                                            options={[
                                                { value: 'reject', label: 'Reject' },
                                                { value: 'approve', label: 'Approve' },
                                            ]}
                                            onChange={handleLoanStatusSelect}
                                            value={filter?.status ? { value: filter.status, label: filter.status.charAt(0).toUpperCase() + filter.status.slice(1) } : null}
                                            className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                            placeholder={activeSection === 'advance-salary' ? 'Adv Salary Status' : 'Loan Status'}
                                            isClearable
                                            classNames={{
                                                control: () =>
                                                    "!rounded-none !rounded-lg !border-none !bg-white !shadow-none !h-full",
                                                valueContainer: () => "!px-2 !py-1",
                                                indicatorsContainer: () => "!px-1",
                                            }}
                                            styles={{
                                                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            }}
                                            menuPortalTarget={document.body}
                                        />
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="flex flex-1 items-center justify-end space-x-5">
                            {filterFor == "Loans" && (
                                <>
                                    <div className="flex items-center text-sm justify-center border-2 text-gray-600 relative rounded-md">
                                        <button 
                                            onClick={() => {}}
                                            className="px-3 py-2"
                                        >
                                            <p>View {activeSection === 'advance-salary' ? 'Adv Salary' : 'Loan'} Repayment</p>
                                        </button>
                                    </div>

                                    {!pathname.includes("/employee-portal") && (
                                        <div className="flex items-center text-sm justify-center bg-blue-600 text-white relative rounded-md">
                                            <button 
                                                onClick={handleAddData || (() => {})}
                                                className="px-4 py-2 flex items-center space-x-2"
                                            >
                                                <p>Create {activeSection === 'advance-salary' ? 'Adv Salary' : 'Loan'}</p>
                                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                                                    <path d="M8 5V11M5 8H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                                                </svg>
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                            {filterFor == "loan-detail" && (
                                <div className="flex items-center text-sm justify-center bg-blue-600 text-white relative rounded-md">
                                    <button 
                                        onClick={handleAddData || (() => {})}
                                        className="ps-4 pe-2 flex items-center justify-center space-x-2"
                                    >
                                        <p>Repayment</p>
                                        <div className="w-0.5 h-9 bg-white"></div>
                                        <div className="flex items-center justify-center">
                                            <PlusCircle size={22} weight="bold"  />
                                        </div>
                                    </button>
                                </div>
                            )}

                            {filterFor == "claims" && (
                                <div className="flex items-center text-sm justify-center bg-blue-600 text-white relative rounded-md">
                                    <button 
                                        onClick={handleAddData || (() => {})}
                                        className="px-4 py-2 flex items-center space-x-2"
                                    >
                                        <p className="capitalize">Create {filterFor}</p>
                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                                            <path d="M8 5V11M5 8H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                                        </svg>
                                    </button>
                                </div>
                            )}

                            {!pathname.includes("/employee-portal") && (
                                <div className="relative" ref={dropdownRef}>
                                    <button 
                                        onClick={toggleDropdown}
                                        className="text-gray-500 rounded-lg border-2 hover:bg-gray-50 p-1.5"
                                    >
                                        <DotsThreeOutlineVertical size={20} weight="fill" />
                                    </button>

                                    {filterFor == "loan-detail" ? 
                                        isOpenOptions && (
                                            <div className="absolute right-5 top-full mt-1 w-[240px] bg-white rounded-lg shadow-lg border border-gray-200 z-50 font-medium overflow-hidden p-1 space-y-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setIsOpenOptions(false);
                                                        if (handleEditLoan) {
                                                            handleEditLoan();
                                                        }
                                                    }}
                                                    className={`w-full px-4 py-2 text-left text-sm flex items-center rounded-md duration-300 ease-in-out transition-all gap-2 hover:border-s-4 hover:border-[#1C1C1C] hover:bg-[#1C1C1C0D]`}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setIsOpenOptions(false);
                                                        if (handlePauseLoan) {
                                                            handlePauseLoan();
                                                        }
                                                    }}
                                                    className={`w-full px-4 py-2 text-left text-sm flex items-center rounded-md duration-300 ease-in-out transition-all gap-2 hover:border-s-4 hover:border-[#1C1C1C] hover:bg-[#1C1C1C0D]`}
                                                >
                                                    Pause Instalment Deduction
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setIsOpenOptions(false);
                                                        if (handleDeleteLoan) {
                                                            handleDeleteLoan();
                                                        }
                                                    }}
                                                    className={`w-full px-4 py-2 text-left text-sm flex items-center rounded-md duration-300 ease-in-out transition-all gap-2 hover:border-s-4 hover:border-[#1C1C1C] hover:bg-[#1C1C1C0D]`}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        ) : 
                                        isOpenOptions && (
                                            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg overflow-hidden shadow-lg border border-gray-200 z-50">
                                                <button
                                                    onClick={() => {}}
                                                    className="w-full px-4 py-3 text-left font-medium hover:bg-blue-td-50 flex items-center space-x-2 transition-colors duration-200 hover:border-l-4 border-blue-600"
                                                >
                                                    <span>Menu Option 1</span>
                                                </button>
                                                <button
                                                    onClick={() => {}}
                                                    className="w-full px-4 py-3 text-left font-medium hover:bg-blue-td-50 flex items-center space-x-2 transition-colors duration-200 hover:border-l-4 border-blue-600"
                                                >
                                                    <span>Menu Option 2</span>
                                                </button>
                                            </div>
                                        )
                                    }
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default FilterPage;