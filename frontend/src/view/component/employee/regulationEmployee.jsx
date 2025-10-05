import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import employeePortalStoreManagements from '../../../store/tdPayroll/employeePortal';
import TableReusable from '../setting/tableReusable';
import PaginationPages from '../paginations';
import { regulationEmployeeHeaders } from '../../../../data/dummy';
import { toast } from "react-toastify";
import { CustomToast } from '../customToast';
import authStoreManagements from '../../../store/tdPayroll/auth';

const RegulationEmployee = ({employeeUuid, fetchType}) => {
    const { createRegulation, getRegulation, dataEmployeeRegulationList, updateRegulation } = employeePortalStoreManagements();
    const { user } = authStoreManagements();
    const [showForm, setShowForm] = useState(false);
    const [attendanceData, setAttendanceData] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [formData, setFormData] = useState({
        dateFrom: '',
        dateTo: '',
        reason: '',
        actualHours: {}
    });

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        const params = {
            limit: 10, 
            page: currentPage,
        };
        const targetData = fetchType ? fetchType : 
                            employeeUuid ? "admin-portal" : 
                            "employee-portal";
        getRegulation(access_token, params, targetData, employeeUuid)
    }, [employeeUuid, fetchType]);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleActualHourChange = (date, field, value) => {
        setFormData(prev => ({
            ...prev,
            actualHours: {
                ...prev.actualHours,
                [date]: {
                    ...prev.actualHours[date],
                    [field]: value
                }
            }
        }));
    };

    const convertTo24Hour = (time12h, ampm) => {
        const [hours, minutes] = time12h.split(':');
        let hours24 = parseInt(hours);
        
        if (ampm === 'AM' && hours24 === 12) {
            hours24 = 0;
        } else if (ampm === 'PM' && hours24 !== 12) {
            hours24 += 12;
        }
        
        return `${hours24.toString().padStart(2, '0')}:${minutes}`;
    };

    const handleSubmit = async () => {
        const access_token = localStorage.getItem("accessToken");
        const regulationData = {
            dateFrom: formData.dateFrom,
            dateTo: formData.dateTo,
            reason: formData.reason,
            details: Object.entries(formData.actualHours).map(([date, hours]) => {
                const attendance = attendanceData[date];
                const checkIn24 = convertTo24Hour(hours.checkInTime, hours.checkInAmPm);
                const checkOut24 = convertTo24Hour(hours.checkOutTime, hours.checkOutAmPm);
                
                return {
                    date,
                    loggedCheckIn: attendance?.checkIn || null,
                    loggedCheckOut: attendance?.checkOut || null,
                    actualCheckIn: dayjs(`${date} ${checkIn24}`, 'YYYY-MM-DD HH:mm').toISOString(),
                    actualCheckOut: dayjs(`${date} ${checkOut24}`, 'YYYY-MM-DD HH:mm').toISOString()
                };
            })
        };
        
        const targetData = fetchType ? fetchType : 
                    employeeUuid ? "admin-portal" : 
                    "employee-portal";
        const response = await createRegulation(access_token, regulationData, targetData, employeeUuid);
        
        if(response){
            const params = {
                limit: 10, 
                page: currentPage,
            };
            await getRegulation(access_token, params, targetData, employeeUuid)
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
            setFormData({
                dateFrom: '',
                dateTo: '',
                reason: '',
                actualHours: {}
            })
            setShowForm(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return dayjs(dateString).format('DD MMM YYYY');
    };

    const getDayName = (dateString) => {
        if (!dateString) return '';
        return dayjs(dateString).format('ddd').toUpperCase();
    };

    const getDateRange = () => {
        if (!formData.dateFrom || !formData.dateTo) return [];
        
        const dates = [];
        let current = dayjs(formData.dateFrom);
        const end = dayjs(formData.dateTo);
        
        while (current.isBefore(end) || current.isSame(end, 'day')) {
            dates.push(current.format('YYYY-MM-DD'));
            current = current.add(1, 'day');
        }
        
        return dates;
    };

    const handleEdit = async (uuid, type) => {
        const payload = {
            status: type
        }
        const targetData = fetchType ? fetchType : 
                    employeeUuid ? "admin-portal" : 
                    "employee-portal";
        const access_token = localStorage.getItem("accessToken");
        const response = await updateRegulation(access_token, payload, targetData, uuid);
        
        if(response){
            const params = {
                limit: 10, 
                page: currentPage,
            };
            await getRegulation(access_token, params, targetData, employeeUuid)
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
            setFormData({
                dateFrom: '',
                dateTo: '',
                reason: '',
                actualHours: {}
            })
        }
    };

    return (
        <div className="w-full min-h-screen flex items-start justify-start p-4 relative">
            <div className="bg-white rounded-lg shadow-lg w-full">
                <div className="flex items-center justify-between p-6 border-b">
                    <h1 className="text-xl font-semibold">Employee Regulation</h1>
                    {!fetchType && (
                        <button 
                            onClick={() => {
                                setShowForm(!showForm)
                                setFormData({
                                    dateFrom: '',
                                    dateTo: '',
                                    reason: '',
                                    actualHours: {}
                                })
                            }}
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                            {showForm ? 'Cancel' : 'Add Regulation'}
                        </button>
                    )}
                </div>

                <div className="p-6">
                    {!showForm && (
                        <>
                            <TableReusable 
                                dataHeaders={regulationEmployeeHeaders} 
                                dataTable={dataEmployeeRegulationList?.list} 
                                tableFor="employeePortalRegulation" 
                                handleEdit={handleEdit} 
                                role={user?.role?.name} 
                            />
                            <div className="w-full absolute bottom-5 flex items-center justify-end">
                                <PaginationPages 
                                    totalPages={dataEmployeeRegulationList?.totalPages} 
                                    currentPage={currentPage} 
                                    setCurrentPage={setCurrentPage} 
                                />
                            </div>
                        </>
                    )}
                    
                    {showForm && (
                        <div className="max-w-full">
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Date Range <span className="text-red-500">*</span>
                                    </label>
                                    <div className="grid grid-cols-2 gap-4 max-w-md">
                                        <input
                                            type="date"
                                            value={formData.dateFrom}
                                            onChange={(e) => handleInputChange('dateFrom', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                        <input
                                            type="date"
                                            value={formData.dateTo}
                                            onChange={(e) => handleInputChange('dateTo', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                </div>

                                {formData.dateFrom && formData.dateTo && (
                                    <div className="overflow-x-auto">
                                        <table className="w-full border-collapse bg-white">
                                            <thead>
                                                <tr className="bg-gray-50">
                                                    <th className="border border-gray-200 px-4 py-3 text-left text-sm font-medium text-gray-700">Date</th>
                                                    <th className="border border-gray-200 px-4 py-3 text-center text-sm font-medium text-gray-700" colSpan="2">Logged Hours</th>
                                                    <th className="border border-gray-200 px-4 py-3 text-center text-sm font-medium text-gray-700" colSpan="4">Actual Hours</th>
                                                </tr>
                                                <tr className="bg-gray-50">
                                                    <th className="border border-gray-200 px-4 py-2"></th>
                                                    <th className="border border-gray-200 px-4 py-2 text-xs text-gray-600">Check-In</th>
                                                    <th className="border border-gray-200 px-4 py-2 text-xs text-gray-600">Check-Out</th>
                                                    <th className="border border-gray-200 px-4 py-2 text-xs text-gray-600">Check-In</th>
                                                    <th className="border border-gray-200 px-4 py-2 text-xs text-gray-600"></th>
                                                    <th className="border border-gray-200 px-4 py-2 text-xs text-gray-600">Check-Out</th>
                                                    <th className="border border-gray-200 px-4 py-2 text-xs text-gray-600"></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {getDateRange().map((date) => {
                                                    const attendance = attendanceData[date];
                                                    const actualHour = formData.actualHours[date];
                                                    
                                                    return (
                                                        <tr key={date}>
                                                            <td className="border border-gray-200 px-4 py-3">
                                                                <div className="font-medium">{getDayName(date)}</div>
                                                                <div className="text-xs text-gray-500">{formatDate(date)}</div>
                                                            </td>
                                                            
                                                            <td className="border border-gray-200 px-4 py-3 text-center text-sm">
                                                                {attendance?.checkIn ? dayjs(attendance.checkIn).format('HH:mm A') : '-'}
                                                            </td>
                                                            <td className="border border-gray-200 px-4 py-3 text-center text-sm">
                                                                {attendance?.checkOut ? dayjs(attendance.checkOut).format('HH:mm A') : '-'}
                                                            </td>
                                                            
                                                            {/* Check-In Time with 12-hour format */}
                                                            <td className="border border-gray-200 px-2 py-3">
                                                                <div className="flex gap-1">
                                                                    <select
                                                                        value={actualHour?.checkInTime?.split(':')[0] || '12'}
                                                                        onChange={(e) => {
                                                                            const minute = actualHour?.checkInTime?.split(':')[1] || '00';
                                                                            handleActualHourChange(date, 'checkInTime', `${e.target.value}:${minute}`);
                                                                        }}
                                                                        className="w-full text-xs border border-gray-300 rounded px-1 py-1"
                                                                    >
                                                                        {Array.from({length: 12}, (_, i) => {
                                                                            const hour = (i + 1).toString().padStart(2, '0');
                                                                            return <option key={hour} value={hour}>{hour}</option>;
                                                                        })}
                                                                    </select>
                                                                    <span className="text-xs self-center">:</span>
                                                                    <select
                                                                        value={actualHour?.checkInTime?.split(':')[1] || '00'}
                                                                        onChange={(e) => {
                                                                            const hour = actualHour?.checkInTime?.split(':')[0] || '12';
                                                                            handleActualHourChange(date, 'checkInTime', `${hour}:${e.target.value}`);
                                                                        }}
                                                                        className="w-full text-xs border border-gray-300 rounded px-1 py-1"
                                                                    >
                                                                        {Array.from({length: 60}, (_, i) => {
                                                                            const minute = i.toString().padStart(2, '0');
                                                                            return <option key={minute} value={minute}>{minute}</option>;
                                                                        })}
                                                                    </select>
                                                                </div>
                                                            </td>
                                                            <td className="border border-gray-200 px-2 py-3">
                                                                <select
                                                                    value={actualHour?.checkInAmPm || 'AM'}
                                                                    onChange={(e) => handleActualHourChange(date, 'checkInAmPm', e.target.value)}
                                                                    className="w-full text-xs border border-gray-300 rounded px-2 py-1"
                                                                >
                                                                    <option value="AM">AM</option>
                                                                    <option value="PM">PM</option>
                                                                </select>
                                                            </td>
                                                            
                                                            {/* Check-Out Time with 12-hour format */}
                                                            <td className="border border-gray-200 px-2 py-3">
                                                                <div className="flex gap-1">
                                                                    <select
                                                                        value={actualHour?.checkOutTime?.split(':')[0] || '12'}
                                                                        onChange={(e) => {
                                                                            const minute = actualHour?.checkOutTime?.split(':')[1] || '00';
                                                                            handleActualHourChange(date, 'checkOutTime', `${e.target.value}:${minute}`);
                                                                        }}
                                                                        className="w-full text-xs border border-gray-300 rounded px-1 py-1"
                                                                    >
                                                                        {Array.from({length: 12}, (_, i) => {
                                                                            const hour = (i + 1).toString().padStart(2, '0');
                                                                            return <option key={hour} value={hour}>{hour}</option>;
                                                                        })}
                                                                    </select>
                                                                    <span className="text-xs self-center">:</span>
                                                                    <select
                                                                        value={actualHour?.checkOutTime?.split(':')[1] || '00'}
                                                                        onChange={(e) => {
                                                                            const hour = actualHour?.checkOutTime?.split(':')[0] || '12';
                                                                            handleActualHourChange(date, 'checkOutTime', `${hour}:${e.target.value}`);
                                                                        }}
                                                                        className="w-full text-xs border border-gray-300 rounded px-1 py-1"
                                                                    >
                                                                        {Array.from({length: 60}, (_, i) => {
                                                                            const minute = i.toString().padStart(2, '0');
                                                                            return <option key={minute} value={minute}>{minute}</option>;
                                                                        })}
                                                                    </select>
                                                                </div>
                                                            </td>
                                                            <td className="border border-gray-200 px-2 py-3">
                                                                <select
                                                                    value={actualHour?.checkOutAmPm || 'AM'}
                                                                    onChange={(e) => handleActualHourChange(date, 'checkOutAmPm', e.target.value)}
                                                                    className="w-full text-xs border border-gray-300 rounded px-2 py-1"
                                                                >
                                                                    <option value="AM">AM</option>
                                                                    <option value="PM">PM</option>
                                                                </select>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Reason <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        value={formData.reason}
                                        onChange={(e) => handleInputChange('reason', e.target.value)}
                                        rows={4}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter reason for regulation..."
                                    />
                                </div>

                                <div className="flex justify-start space-x-4 pt-4">
                                    <button
                                        onClick={handleSubmit}
                                        className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                                    >
                                        Submit
                                    </button>
                                    <button
                                        onClick={() => setShowForm(false)}
                                        className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RegulationEmployee;