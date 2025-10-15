import React, { useState, useEffect } from 'react';
import { Clock, SignIn, SignOut } from '@phosphor-icons/react';
import employeeStoreManagements from '../../../store/tdPayroll/employee';
import reportStoreManagements from '../../../store/tdPayroll/report';
import employeePortalStoreManagements from '../../../store/tdPayroll/employeePortal';

function CheckInCheckOut({ isEmployeePortal = false, employeeUuid = null }) {
  const { createEmployeeAttendance, getEmployeeOverview, lastestEmployeeAttendance, getEmployeeTodayData, employeeTodayShiftData } = employeeStoreManagements();
  const { fetchDataReport } = reportStoreManagements();
  const { fetchDataReportEmployeePortal } = employeePortalStoreManagements();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [status, setStatus] = useState('Remote Out');
  const [completedSessionsTime, setCompletedSessionsTime] = useState({ hours: 0, minutes: 0, seconds: 0 });

  const isSameDay = (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const calculateElapsedTime = (checkInDate) => {
    if (!checkInDate) return { hours: 0, minutes: 0, seconds: 0 };
    const now = new Date();
    const checkIn = new Date(checkInDate);
    const diffMs = now - checkIn;
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
    return { hours, minutes, seconds };
  };

  const calculateTotalWorkedTime = (checkInDate, checkOutDate) => {
    if (!checkInDate || !checkOutDate) return { hours: 0, minutes: 0, seconds: 0 };
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const diffMs = checkOut - checkIn;
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
    return { hours, minutes, seconds };
  };

  const normalizeTime = (timeObj) => {
    let { hours, minutes, seconds } = timeObj;
    if (seconds >= 60) {
      minutes += Math.floor(seconds / 60);
      seconds = seconds % 60;
    }
    if (minutes >= 60) {
      hours += Math.floor(minutes / 60);
      minutes = minutes % 60;
    }
    return { hours, minutes, seconds };
  };

  const addTimes = (time1, time2) => {
    return normalizeTime({
      hours: time1.hours + time2.hours,
      minutes: time1.minutes + time2.minutes,
      seconds: time1.seconds + time2.seconds
    });
  };

  const refreshCalendarData = async () => {
    try {
      const access_token = localStorage.getItem("accessToken");
      const today = new Date();
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      const startDate = formatDateToDDMMMyyyy(startOfMonth);
      const endDate = formatDateToDDMMMyyyy(endOfMonth);
      if (isEmployeePortal) {
        await fetchDataReportEmployeePortal(access_token, {
          startDate: startDate,
          endDate: endDate,
        }, "attandance-employe", "");
      } else {
        await fetchDataReport(access_token, {
          startDate: startDate,
          endDate: endDate,
        }, "attandance-employe", "", employeeUuid);
      }
      
      window.dispatchEvent(new CustomEvent('attendanceUpdated', {
        detail: { type: 'attendance-change', timestamp: new Date() }
      }));
      
    } catch (error) {
      console.error('❌ Error refreshing calendar data:', error);
    }
  };

  const formatDateToDDMMMyyyy = (date) => {
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 
                   'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const day = String(date.getDate()).padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  useEffect(() => {
    if(!employeeTodayShiftData) {
      const access_token = localStorage.getItem("accessToken");
      getEmployeeTodayData(access_token, "shift");
    }
  }, []);

  useEffect(() => {
    const access_token = localStorage.getItem("accessToken");
    getEmployeeOverview(access_token, "attendance");
  }, []);

  useEffect(() => {
    if (lastestEmployeeAttendance && Array.isArray(lastestEmployeeAttendance)) {
      const now = new Date();
      let totalCompletedTime = { hours: 0, minutes: 0, seconds: 0 };
      let activeSession = null;
      lastestEmployeeAttendance.forEach(attendance => {
        const attendanceDate = new Date(attendance.createdAt);
        if (isSameDay(attendanceDate, now)) {
          const checkIn = new Date(attendance.checkIn);
          const checkOut = attendance.checkOut ? new Date(attendance.checkOut) : null;
          if (checkOut) {
            const sessionTime = calculateTotalWorkedTime(checkIn, checkOut);
            totalCompletedTime = addTimes(totalCompletedTime, sessionTime);
          } else {
            activeSession = attendance;
          }
        }
      });
      setCompletedSessionsTime(totalCompletedTime);
      if (activeSession) {
        setStatus('Remote In');
        setIsCheckedIn(true);
        setCheckInTime(new Date(activeSession.checkIn));

        const currentSessionTime = calculateElapsedTime(activeSession.checkIn);
        const combinedTime = addTimes(totalCompletedTime, currentSessionTime);
        setElapsedTime(combinedTime);
      } else {
        setElapsedTime(totalCompletedTime);
        setStatus('Remote Out');
        setIsCheckedIn(false);
        setCheckInTime(null);
      }
    } else if (lastestEmployeeAttendance && !Array.isArray(lastestEmployeeAttendance)) {
      const now = new Date();
      const attendanceDate = new Date(lastestEmployeeAttendance.updatedAt);
      if (isSameDay(attendanceDate, now)) {
        const checkIn = new Date(lastestEmployeeAttendance.checkIn);
        const checkOut = lastestEmployeeAttendance.checkOut 
          ? new Date(lastestEmployeeAttendance.checkOut) 
          : null;

        if (checkOut) {
          const totalTime = calculateTotalWorkedTime(checkIn, checkOut);
          setElapsedTime(totalTime);
          setStatus('Remote Out');
          setIsCheckedIn(false);
          setCheckInTime(null);
        } else {
          setStatus('Remote In');
          setIsCheckedIn(true);
          setCheckInTime(checkIn);
          const currentTime = calculateElapsedTime(checkIn);
          setElapsedTime(currentTime);
        }
      } else {
        setElapsedTime({ hours: 0, minutes: 0, seconds: 0 });
        setIsCheckedIn(false);
        setCheckInTime(null);
        setStatus('Remote Out');
      }
    }
  }, [lastestEmployeeAttendance]);

  useEffect(() => {
    let interval;
    if (isCheckedIn && checkInTime) {
      interval = setInterval(() => {
        const currentSessionTime = calculateElapsedTime(checkInTime);
        const combinedTime = addTimes(completedSessionsTime, currentSessionTime);
        setElapsedTime(combinedTime);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCheckedIn, checkInTime, completedSessionsTime]);

  const formatTime = (time) => String(time).padStart(2, '0');
  const handleCheckIn = async () => {
    const now = new Date();
    const formData = {
      checkIn: now.toISOString(),
      checkOut: ""
    };
    
    const access_token = localStorage.getItem("accessToken");
    const response = await createEmployeeAttendance(formData, access_token, "check-in");
    
    if (response) {
      setIsCheckedIn(true);
      setCheckInTime(now);
      setStatus('Remote In');
      await getEmployeeOverview(access_token, "attendance");
      await refreshCalendarData();
    }
  };

  const handleCheckOut = async () => {
    if (!checkInTime) {
      return;
    }
    const now = new Date();
    const formData = {
      checkIn: checkInTime.toISOString(),
      checkOut: now.toISOString()
    };
    
    const access_token = localStorage.getItem("accessToken");
    const response = await createEmployeeAttendance(formData, access_token, "check-out");
    if (response) {
      const currentSessionTime = calculateTotalWorkedTime(checkInTime, now);
      const finalTime = addTimes(completedSessionsTime, currentSessionTime);
      setElapsedTime(finalTime);
      setIsCheckedIn(false);
      setCheckInTime(null);
      setStatus('Remote Out');
      setCompletedSessionsTime(finalTime);
      await getEmployeeOverview(access_token, "attendance");
      await refreshCalendarData();
    } 
  };

  return (
    <div className="w-full flex flex-col items-center justify-center space-y-2">
      {employeeTodayShiftData && (
        <>
          {/* Status */}
          <div className="text-green-400 text-sm font-medium">
            {status}
          </div>

          <div className="w-full flex flex-col items-center justify-center space-y-4">
            {/* Timer Display */}
            <div className="w-full flex items-center justify-center space-x-2">
              <div className="p-2 rounded-md bg-gray-300">
                {formatTime(elapsedTime.hours)}
              </div>
              <h1 className='text-gray-300 space-x-2 text-xl'>:</h1>
              <div className="p-2 rounded-md bg-gray-300">
                {formatTime(elapsedTime.minutes)}
              </div>
              <h1 className='text-gray-300 space-x-2 text-xl'>:</h1>
              <div className="p-2 rounded-md bg-gray-300">
                {formatTime(elapsedTime.seconds)}
              </div>
            </div>

            {/* Check-in/Check-out Buttons */}
            <div className="flex items-center space-x-4">
              {!isCheckedIn ? (
                <button
                  onClick={handleCheckIn}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md transition-colors duration-200"
                >
                  <SignIn size={20} />
                  <span className="text-sm font-medium">Check-in</span>
                </button>
              ) : (
                <button
                  onClick={handleCheckOut}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md border-2 border-red-400 transition-colors duration-200"
                >
                  <SignOut size={20} />
                  <span className="text-sm font-medium">Check-out</span>
                </button>
              )}

              {/* Clock Icon */}
              <div className="bg-orange-200 p-2 rounded-lg">
                <Clock size={20} className="text-orange-600" />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default CheckInCheckOut;