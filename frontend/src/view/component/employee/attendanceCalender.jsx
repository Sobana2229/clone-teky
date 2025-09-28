import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import isoWeek from "dayjs/plugin/isoWeek";
import reportStoreManagements from '../../../store/tdPayroll/report';
import MonthlyNavigator from '../monthlyNavigator';
import employeePortalStoreManagements from '../../../store/tdPayroll/employeePortal';
dayjs.extend(isoWeek);

const AttendanceCalender = ({employeeUuid, isEmployeePortal}) => {
    const [currentMonth, setCurrentMonth] = useState(dayjs());
    const { dataAttandanceEmployee, fetchDataReport } = reportStoreManagements();
    const { dataAttandanceEmployeePortal, fetchDataReportEmployeePortal } = employeePortalStoreManagements();
    const [monthOffset, setMonthOffset] = useState(0);
    const baseStart = dayjs().startOf("week");
    const startDate = baseStart.add(monthOffset * 7, "day");
    const endDate = startDate.add(6, "day");
    const [search, setSearch] = useState("");

    useEffect(() => {
        if(dataAttandanceEmployee?.length === 0 || dataAttandanceEmployeePortal?.length === 0){
            const token = localStorage.getItem("accessToken");
            if(isEmployeePortal){
                fetchDataReportEmployeePortal(token, {
                    startDate: startDate.format("DD-MMM-YYYY"),
                    endDate: endDate.format("DD-MMM-YYYY"),
                }, "attandance-employe", search);
            } else {
                fetchDataReport(token, {
                    startDate: startDate.format("DD-MMM-YYYY"),
                    endDate: endDate.format("DD-MMM-YYYY"),
                }, "attandance-employe", search, employeeUuid);
            }
        }
    }, []);

    const handleMonthChange = (delta) => {
        const newOffset = monthOffset + delta;
        setMonthOffset(newOffset);
        
        const newStart = baseStart.clone().add(newOffset, "month").startOf("month");
        const newEnd = newStart.clone().endOf("month");
        const token = localStorage.getItem("accessToken");
        if(isEmployeePortal){
            fetchDataReportEmployeePortal(
                token,
                {
                    startDate: newStart.format("DD-MMM-YYYY"),
                    endDate: newEnd.format("DD-MMM-YYYY"),
                },
                "attandance-employe",
                search,
                employeeUuid
            );
        } else {
            fetchDataReport(
                token,
                {
                    startDate: newStart.format("DD-MMM-YYYY"),
                    endDate: newEnd.format("DD-MMM-YYYY"),
                },
                "attandance-employe",
                search,
                employeeUuid
            );
        }
    };


    const getCalendarDays = () => {
        const startOfMonth = currentMonth.startOf('month');
        const endOfMonth = currentMonth.endOf('month');
        const startOfWeek = startOfMonth.startOf('week');
        const endOfWeek = endOfMonth.endOf('week');
        
        const days = [];
        let current = startOfWeek;
        
        while (current.isBefore(endOfWeek) || current.isSame(endOfWeek, 'day')) {
            days.push(current);
            current = current.add(1, 'day');
        }
        
        return days;
    };

    const getStatusStyle = (status, isCurrentMonth) => {
        if (!isCurrentMonth) {
            return 'text-gray-300 bg-gray-50';
        }

        const baseClasses = 'text-sm font-medium';
        
        switch (status) {
            case 'present':
                return `${baseClasses} bg-green-100 text-green-800 border-l-4 border-green-500`;
            case 'absent':
                return `${baseClasses} bg-red-100 text-red-800 border-l-4 border-red-500`;
            case 'half-day':
                return `${baseClasses} bg-yellow-100 text-yellow-800 border-l-4 border-yellow-500`;
            case 'weekend':
                return `${baseClasses} bg-gray-100 text-gray-600 border-l-4 border-gray-400`;
            case 'paid-leave':
                return `${baseClasses} bg-orange-100 text-orange-800 border-l-4 border-orange-500`;
            default:
                return `${baseClasses} bg-white text-gray-800`;
        }
    };

    const weekDays = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

    return (
        <div className="w-full h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-lg w-full">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center space-x-4">
                        <div className="w-full">
                            <MonthlyNavigator
                                startDate={startDate}
                                endDate={endDate}
                                onMonthChange={handleMonthChange}

                            />
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => setCurrentMonth(dayjs())}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                    >
                        Today
                    </button>
                </div>

                {/* Calendar Grid */}
                <div className="p-6">
                    {/* Week days header */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {weekDays.map(day => (
                            <div key={day} className="p-3 text-center text-sm font-semibold text-gray-600 bg-gray-50">
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Calendar days */}
                    <div className="grid grid-cols-7 gap-1">
                        {getCalendarDays().map(day => {
                            const dateStr = day.format('YYYY-MM-DD');
                            const isCurrentMonth = day.month() === currentMonth.month();
                            const isToday = day.isSame(dayjs(), 'day');
                            const attendance = isEmployeePortal ? dataAttandanceEmployeePortal[dateStr] : dataAttandanceEmployee[dateStr];
                            
                            return (
                                <div
                                    key={dateStr}
                                    className={`
                                        min-h-[120px] p-2 border border-gray-200
                                        ${isCurrentMonth ? 'bg-white' : 'bg-gray-50'}
                                        ${isToday ? 'ring-2 ring-blue-500' : ''}
                                    `}
                                >
                                    <div className={`
                                        text-lg font-medium mb-2
                                        ${isCurrentMonth ? 'text-gray-800' : 'text-gray-400'}
                                        ${isToday ? 'text-blue-600 font-bold' : ''}
                                    `}>
                                        {day.date()}
                                    </div>
                                    
                                    {attendance && isCurrentMonth && (
                                        <div className={`
                                            p-2 rounded-md text-xs
                                            ${getStatusStyle(attendance.status, isCurrentMonth)}
                                        `}>
                                            {attendance.type}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Legend */}
                <div className="px-6 pb-6">
                    <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-green-100 border-l-4 border-green-500 rounded"></div>
                            <span>Present</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-red-100 border-l-4 border-red-500 rounded"></div>
                            <span>Absent</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-yellow-100 border-l-4 border-yellow-500 rounded"></div>
                            <span>Half Day</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-gray-100 border-l-4 border-gray-400 rounded"></div>
                            <span>Weekend</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-orange-100 border-l-4 border-orange-500 rounded"></div>
                            <span>Paid Leave</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AttendanceCalender;