import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import employeePortalStoreManagements from '../../../store/tdPayroll/employeePortal';
import TableReusable from '../setting/tableReusable';
import PaginationPages from '../paginations';
import { leaveEmployeeHeaders } from '../../../../data/dummy';
import { toast } from "react-toastify";
import { CustomToast } from '../customToast';
import authStoreManagements from '../../../store/tdPayroll/auth';
import ReuseableInput from '../reuseableInput';
import { checkPermission } from '../../../../helper/globalHelper';
import { useLocation, useParams } from 'react-router-dom';
import employeeStoreManagements from '../../../store/tdPayroll/employee';
import Select from "react-select";
import FilterPage from '../filterPage';
import { X } from '@phosphor-icons/react';

const styles = {
    tableWrapper: {
        width: "100%",
        height: "100%",
        padding: "0 40px 40px 40px",
    }
};

// ngikutin reimbursement employee portal
const initialPeriodDayjs = dayjs().format("YYYY-MM")

const LeaveEmployee = ({employeeUuid, fetchType}) => {
    const { createLeave, getLeave, dataEmployeeLeave, updateLeave, getLeaveLimit, dataEmployeeLeaveList, getLeaveList, getOneLeave, dataEmployeeLeaveLimit } = employeePortalStoreManagements();
    const { getEmployeeOverview, dataEmployeesOptions } = employeeStoreManagements();
    const {pathname} = useLocation();
    const { user } = authStoreManagements();
    const { id } = useParams();
    const [showForm, setShowForm] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [editingUuid, setEditingUuid] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [tempUuid, setTempUuid] = useState(null);
    const [formData, setFormData] = useState({
        dateFrom: '',
        dateTo: '',
        reason: '',
        leaveUuid: null
    });

    const [filter, setFilter] = useState({
        period: initialPeriodDayjs,
        employeeUuid: "",
    });

    const targetUuid = id ? id : employeeUuid;
    const targetFetch = id ? "employee" : fetchType;
    
    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        if (!dataEmployeesOptions) {
            getEmployeeOverview(access_token, "employeeOptions");
        }
    }, []);

    useEffect(() => {
        if(!dataEmployeeLeave){
            const access_token = localStorage.getItem("accessToken");
            getLeave(access_token, "options")
        }
    }, [targetUuid, targetFetch]);

    useEffect(() => {
        // if(!dataEmployeeLeaveList){
            const access_token = localStorage.getItem("accessToken");
            const params = {
                    limit: 10, 
                    page: currentPage,
                };
            getLeaveList(access_token, params, targetFetch, targetUuid)
        // }
    }, [targetUuid, targetFetch]);

    const handleEmployeeSelect = async (selectedOption) => {
        setFormData(prev => ({
            ...prev,
            employeeUuid: selectedOption.value,
            leaveUuid: ""  
        }))
        setTempUuid(selectedOption.value);
    };

    const getSelectedValue = (options, valueKey) => {
        if (!options || !Array.isArray(options)) return null;        
        return options.find(option => option.value === formData[valueKey]) || null;
    };

    const handleInputChange = async (e) => {
        const { name, value } = e.target;
        if(name === "leaveUuid"){
            const access_token = localStorage.getItem("accessToken");
            const params = {
                tempUuid: tempUuid ? tempUuid : targetUuid
            }
            await getLeaveLimit(access_token, value, params)
        }
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEdit = async (uuid, type) => {
        const access_token = localStorage.getItem("accessToken");
        let response;
        if (type !== "edit") {
            const body = {
                status: type
            }
            response = await updateLeave(access_token, body, uuid);
        } else {
            setShowForm(true);
            const leaveData = await getOneLeave(access_token, uuid)
            if (leaveData) {
                setFormData({
                    dateFrom: dayjs(leaveData.dateFrom).format('YYYY-MM-DD'),
                    dateTo: dayjs(leaveData.dateTo).format('YYYY-MM-DD'),
                    reason: leaveData.reason || '',
                    leaveUuid: leaveData.leaveUuid || null,
                    employeeUuid: leaveData.employeeUuid || null
                });
                setEditingUuid(uuid);
                setIsEditMode(true);
                setTempUuid(leaveData?.targetUuid || null);
            }
            return;
        }  
        if(response){
            const params = {
                limit: 10, 
                page: currentPage,
            };
            await getLeaveList(access_token, params, targetFetch, targetUuid)
            const successMessage = isEditMode ? 'Regulation updated successfully' : 'Regulation created successfully';
            toast(<CustomToast message={response || successMessage} status="success" />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: "transparent",
                    boxShadow: "none",
                    padding: 0,
                },
            });
            resetForm();
        }
    };

    const handleSubmit = async () => {
        const access_token = localStorage.getItem("accessToken");
        const targetData = targetFetch ? targetFetch : 
                            targetUuid ? "admin-portal" : 
                            "employee-portal";
        let response;
        if(isEditMode && editingUuid){
            response = await updateLeave(access_token, formData, editingUuid);
        }else{
            response = await createLeave(access_token, formData, targetData, formData?.employeeUuid || targetUuid);
        }
        if(response){
            const params = {
                limit: 10, 
                page: currentPage,
            };
            await getLeaveList(access_token, params, targetFetch, targetUuid)
            toast(<CustomToast message={response} status="success" />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: "transparent",
                    boxShadow: "none",
                    padding: 0,
                },
            });
            resetForm();
        }
    };

    const resetForm = () => {
        setFormData({
            dateFrom: '',
            dateTo: '',
            reason: '',
            leaveUuid: '',  // ✅ CHANGE FROM null TO ""
            employeeUuid: '' // ✅ ADD INI
        });
        setShowForm(false);
        setIsEditMode(false);
        setEditingUuid(null);
        setTempUuid(null);  // ✅ ADD INI
    };
    const fullDate = (dateString) => {
        return dayjs(dateString).format("MM/DD/YYYY (dddd)")
    }
    const getDayName = (dateString) => {
        return dayjs(dateString).format("dddd");
    }
    const weekendChecks = () => {
        return (getDayName(formData.dateFrom) === "Saturday" ||
            getDayName(formData.dateFrom) === "Sunday" ||
            getDayName(formData.dateTo) === "Saturday" ||
            getDayName(formData.dateTo) === "Sunday")
    }
    const dayDiffs = () => {
        return dayjs(formData.dateTo).diff(dayjs(formData.dateFrom), 'day')
    }

    return (
        <div className="
                w-full h-full flex items-start justify-start relative overflow-x-hidden
                bg-gray-td-100"
        >
            {checkPermission(user, "Leave", "View") ? (
                <div className="w-full h-full max-h-full"
                >
                
                {/*header for employee portal and when showForm*/}
                {(pathname === "/employee-portal/leave-attendance" || showForm) && (
                    <div className="flex items-center justify-between p-6 border-b bg-white"
                    >
                        
                        {/* TITLE */}
                        <h1 className="text-xl font-semibold">
                            {showForm ? `Leave Request` : `Leave`}
                            {isEditMode && <span className="text-sm text-blue-600 ml-2">(Editing)</span>}
                        </h1>

                        {/* ADD LEAVES BUTTON */}

                        <button 
                            onClick={() => {
                                if (showForm) {
                                    resetForm();
                                } else {
                                    setShowForm(true);
                                    setIsEditMode(false);
                                    setEditingUuid(null);
                                }
                            }}
                            className={showForm ? 
                                `p-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors border` : 
                                "px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                            }
                        >
                            {showForm ? 
                                <X size={20} weight="bold" /> : 
                                'Add Leaves'
                            }
                                
                        </button>
                    </div>
                )}

                

                    <div className="w-full overflow-hidden relative"
                    >
                        {!showForm && (
                            <>
                                {/* FILTER BAR (conditional for leave-approval)*/}
                                {pathname === "/leave-approval" && (
                                    <FilterPage
                                        filterFor="leave-approval"
                                        addData={() => setShowForm(true)}
                                        setFilter={setFilter}
                                        filter={filter}
                                    />
                                )}

                                <div style={styles.tableWrapper}>
                                    <TableReusable
                                        dataHeaders={leaveEmployeeHeaders}
                                        dataTable={dataEmployeeLeaveList?.list}
                                        tableFor="employeePortalLeave"
                                        handleEdit={handleEdit}
                                    />
                                </div>

                                <div className="w-full absolute bottom-5 flex items-center justify-end">
                                    <PaginationPages 
                                        totalPages={dataEmployeeLeaveList?.totalPages} 
                                        currentPage={currentPage} 
                                        setCurrentPage={setCurrentPage} 
                                    />
                                </div>
                            </>
                        )}
                        
                        {showForm && (
                            <div className="max-w-full p-6 overflow-auto"
                            >
                                <div className="
                                    h-full 
                                    bg-white p-6 rounded-lg shadow-md
                                    flex
                                    justify-between
                                    items-start
                                    gap-14"
                                >   

                                    {/* form container */}
                                    <div
                                        className='
                                            w-2/3
                                            flex
                                            flex-col
                                            gap-6'
                                    >
                                        {/* Employee Selection (only admin) ngambil dari regulation employee*/}
                                        {pathname == "/leave-approval" && (
                                            <div className="w-full">
                                                <Select
                                                    options={dataEmployeesOptions}
                                                    onChange={handleEmployeeSelect} // FIXED: Correct handler
                                                    value={getSelectedValue(dataEmployeesOptions, 'employeeUuid')}
                                                    className='w-full bg-transparent focus:ring-0 outline-none text-sm rounded-lg'
                                                    placeholder="Select an Employee"
                                                    classNames={{
                                                        control: () => "!rounded-md !bg-white !h-full",
                                                        valueContainer: () => "!px-2 !py-1.5",
                                                        indicatorsContainer: () => "!px-1",
                                                    }}
                                                    styles={{
                                                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                                        control: (base, state) => ({
                                                            ...base,
                                                            borderLeftWidth: '6px',
                                                            borderLeftColor: '#B91C1C',
                                                            borderRadius: '6px',
                                                            borderColor: state.isFocused ? '#d1d5db' : '#d1d5db',
                                                            boxShadow: 'none',
                                                            '&:hover': {
                                                                borderColor: '#d1d5db',
                                                                borderLeftColor: '#B91C1C',
                                                            }
                                                        }),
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

                                        {/* Leave Type */}
                                        <div className="w-full">
                                            <ReuseableInput
                                                id="leaveUuid"
                                                name="leaveUuid"
                                                value={formData.leaveUuid}
                                                onChange={handleInputChange}
                                                as="select"
                                                isFocusRing={false}
                                                isBorderLeft={true}
                                                borderColor={"red-td-500"}
                                            >
                                                <option value="" hidden>Select</option>
                                                {dataEmployeeLeave?.map((el, idx) => (
                                                    <option key={idx} value={el?.uuid} className="capitalize">
                                                        {el?.leaveName}
                                                    </option>
                                                ))}
                                            </ReuseableInput>
                                        </div>

                                        {/* Date Range */}
                                        <div
                                            className="w-full"
                                        >
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Date Range <span className="text-red-500">*</span>
                                            </label>
                                            <div className="grid grid-cols-2 gap-4 max-w-full w-full">
                                                <input
                                                    type="date"
                                                    value={formData.dateFrom}
                                                    name="dateFrom"
                                                    onChange={handleInputChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                                <input
                                                    type="date"
                                                    value={formData.dateTo}
                                                    name="dateTo"
                                                    onChange={handleInputChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </div>
                                        </div>

                                        {/* Remaining Days Info */}
                                        {(dataEmployeeLeaveLimit && formData.leaveUuid) && (
                                            <div
                                                className="
                                                w-full
                                                flex
                                                flex-col 
                                                items-center 
                                                justify-center
                                                rounded-md
                                                p-4"
                                                style={{ backgroundColor: "#f7faff" }}
                                            >

                                                {/* day and weekend info */}
                                                <div
                                                    className="
                                                    flex
                                                    flex-row
                                                    items-center 
                                                    justify-between
                                                    w-full 
                                                    border-b 
                                                    border-gray-300
                                                    px-2 
                                                    pb-2 
                                                    mb-4
                                                ">
                                                    <div
                                                        className='w-1/2'
                                                    >
                                                        <h1>{fullDate(formData.dateFrom)} - </h1>
                                                        <h1>{fullDate(formData.dateTo)}</h1>
                                                    </div>

                                                    {/* weekend info */}
                                                    <div
                                                        className='w-1/2'
                                                    >
                                                        <ReuseableInput
                                                            label=""
                                                            id=""
                                                            name=""
                                                            value={
                                                                weekendChecks() ? "Weekend" : "Weekday"
                                                            }
                                                            isDisabled={true}
                                                            required={false}
                                                            isFocusRing={false}
                                                            isBorderLeft={true}
                                                            borderColor={weekendChecks() ? "red-td-500" : "gray-300"}
                                                        />
                                                    </div>
                                                </div>

                                                {/* remaining balance and leave info */}
                                                <div
                                                    className="
                                                    flex
                                                    flex-row
                                                    items-center 
                                                    justify-between 
                                                    w-full 
                                                    px-2
                                                "

                                                >
                                                    <h1>Total Applied Leave Days:</h1>
                                                    <div
                                                        className='w-1/2'
                                                    >
                                                        <h1>{dayDiffs()}</h1>
                                                    </div>
                                                    {/* <h1>used Days: {dataEmployeeLeaveLimit?.balance?.usedDays}</h1>
                                                <h1>total: {dataEmployeeLeaveLimit?.balance?.allocatedDays}</h1> */}
                                                </div>

                                                <div
                                                    className="
                                                    flex
                                                    flex-row
                                                    items-center 
                                                    justify-between 
                                                    w-full 
                                                    px-2
                                                "

                                                >
                                                    <h1>Remaining Balance:</h1>
                                                    <div
                                                        className='w-1/2'
                                                    >
                                                        <h1>{dataEmployeeLeaveLimit?.balance?.remainingDays}</h1>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Reason */}
                                        <div className="w-full">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Reason <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                value={formData.reason}
                                                name="reason"
                                                onChange={handleInputChange}
                                                rows={4}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Enter reason for regulation..."
                                            />
                                        </div>

                                        <div className="flex justify-start space-x-4 pt-4 border-t border-gray-200">
                                            <button
                                                onClick={handleSubmit}
                                                disabled={!formData.dateFrom || !formData.dateTo || !formData.reason.trim()}
                                                className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                                            >
                                                {isEditMode ? 'Update Leave' : 'Submit Leave'}
                                            </button>
                                            <button
                                                onClick={resetForm}
                                                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                    
                                    {/* Sick Leave Summary: still hardcode */}
                                    <div
                                        className="
                                            w-1/3
                                            bg-[#fefbf3]
                                            rounded-md
                                            p-6
                                            h-fit
                                            flex
                                            flex-col
                                            items-center
                                            gap-4"
                                    >   

                                        {/* Sick Leave */}
                                        <div
                                            className="
                                                w-full 
                                                text-start"
                                        >
                                            <h1
                                                className="text-lg font-semibold"
                                            >
                                                Sick Leave Summary
                                            </h1>
                                            <h2
                                                className="text-sm text-gray-600"
                                            >
                                                As of 11 Oct 2025
                                            </h2>
                                        </div>

                                        {/* total days */}
                                        <div
                                            className="
                                                w-full
                                                flex
                                                flex-col 
                                                items-center 
                                                justify-center"
                                        >
                                            <div
                                                className="
                                                    flex
                                                    flex-row
                                                    items-center 
                                                    justify-between 
                                                    w-full
                                                "
                                            >
                                                <h1
                                                    className="text-xl font-semibold"
                                                >
                                                    Total Days
                                                </h1>

                                                <h1
                                                    className="text-lg font-semibold"
                                                >
                                                    15
                                                </h1>
                                            </div>

                                            <div
                                                className="
                                                    flex
                                                    flex-row
                                                    items-center 
                                                    justify-between 
                                                    w-full
                                                "

                                            >
                                                <h1>Available Days</h1>
                                                <h1
                                                    className="text-lg font-semibold"
                                                >
                                                    15
                                                </h1>
                                            </div>

                                            <div
                                                className="
                                                    flex
                                                    flex-row
                                                    items-center 
                                                    justify-between 
                                                    w-full
                                                "

                                            >
                                                <h1>Booked Now</h1>
                                                <h1
                                                    className="text-lg font-semibold"
                                                >
                                                    0
                                                </h1>
                                            </div>
                                        </div>

                                        {/* remaining balance */}
                                        <div
                                            className="
                                                w-full
                                                flex
                                                flex-col 
                                                items-center 
                                                justify-center"
                                        >
                                            {/* remaining balance and leave info */}
                                            <div
                                                className="
                                                    flex
                                                    flex-row
                                                    items-center 
                                                    justify-between 
                                                    w-full
                                                "
                                            >
                                                <h1
                                                    className="text-lg text-gray-600"
                                                >
                                                    Remaining Balance
                                                </h1>

                                                <h1
                                                    className="text-lg font-semibold"
                                                >
                                                    15
                                                </h1>
                                            </div>

                                            <div
                                                className="
                                                    flex
                                                    flex-row
                                                    items-center 
                                                    justify-between 
                                                    w-full
                                                ">
                                                <h2
                                                    className="text-sm text-gray-600"
                                                >
                                                    As of 11 Oct 2025
                                                </h2>
                                            </div>
                                        </div>

                                        {/* yearly projection */}
                                        <div
                                            className="
                                                mt-4
                                                w-full
                                                bg-[#f1d093]
                                                p-4
                                                border-l-8
                                                border-l-[#d0801c]"
                                        >
                                            <div className="w-full text-start">
                                                <h1 className="text-lg font-semibold">
                                                    Yearly Projection (2025-12-31)
                                                </h1>
                                                <h2 className="text-sm text-gray-600">
                                                    Estimated Balance: 15 Days
                                                </h2>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <p>No data available</p>
            ) }
        </div>
    );
};

export default LeaveEmployee;