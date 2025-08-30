import React, { useState, useEffect } from 'react';
import { Clock, SignIn, SignOut } from '@phosphor-icons/react';
import employeeStoreManagements from '../../../store/tdPayroll/employee';

function CheckInCheckOut() {
  const { createEmployeeAttendance, getEmployeeOverview, lastestEmployeeAttendance } = employeeStoreManagements();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState(null);
  const [totalWorked, setTotalWorked] = useState(0);
  const [elapsedTime, setElapsedTime] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [status, setStatus] = useState('Remote In');
  const [formData, setFormData] = useState({
    checkIn: "",
    checkOut: "",
  });

  const isSameDay = (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d1.getFullYear() === d2.getFullYear() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getDate() === d2.getDate();
  };

  const calculateTotalWorkedTime = (attendance) => {
    if (!attendance || !attendance.checkIn) return 0;
    const checkInTime = new Date(attendance.checkIn);
    const checkOutTime = attendance.checkOut ? new Date(attendance.checkOut) : null;
    const now = new Date();
    if (!isSameDay(checkInTime, now)) {
      return 0;
    }
    if (checkOutTime) {
      return checkOutTime - checkInTime;
    } else {
      setIsCheckedIn(true);
      setCheckInTime(checkInTime);
      return now - checkInTime;
    }
  };

  useEffect(() => {
    const access_token = localStorage.getItem("accessToken");
    getEmployeeOverview(access_token, "attendance");
  }, []);

  useEffect(() => {
    if (lastestEmployeeAttendance) {
      const now = new Date();
      const attendanceDate = new Date(lastestEmployeeAttendance.updatedAt);
      if (isSameDay(attendanceDate, now)) {
        const calculatedTotal = calculateTotalWorkedTime(lastestEmployeeAttendance);
        setTotalWorked(calculatedTotal);
        if (lastestEmployeeAttendance.checkOut) {
          setStatus('Remote Out');
          setIsCheckedIn(false);
          setCheckInTime(null);
        } else {
          setStatus('Remote In');
          setIsCheckedIn(true);
          setCheckInTime(new Date(lastestEmployeeAttendance.checkIn));
        }
      } else {
        setTotalWorked(0);
        setIsCheckedIn(false);
        setCheckInTime(null);
        setStatus('Remote Out');
        setElapsedTime({ hours: 0, minutes: 0, seconds: 0 });
      }
    }
  }, [lastestEmployeeAttendance]);

  useEffect(() => {
    let interval;
    if (isCheckedIn && checkInTime) {
      interval = setInterval(() => {
        const now = new Date();
        const diff = now - checkInTime;
        const total = totalWorked + diff;
        const hours = Math.floor(total / (1000 * 60 * 60));
        const minutes = Math.floor((total % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((total % (1000 * 60)) / 1000);
        setElapsedTime({ hours, minutes, seconds });
      }, 1000);
    } else {
      const hours = Math.floor(totalWorked / (1000 * 60 * 60));
      const minutes = Math.floor((totalWorked % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((totalWorked % (1000 * 60)) / 1000);
      setElapsedTime({ hours, minutes, seconds });
    }
    return () => clearInterval(interval);
  }, [isCheckedIn, checkInTime, totalWorked]);

  const formatTime = (time) => String(time).padStart(2, '0');
  const handleCheckIn = async () => {
    const now = new Date();
    setIsCheckedIn(true);
    setCheckInTime(now);
    setStatus('Remote In');
    const updatedForm = {
      ...formData,
      checkIn: now.toISOString(),
      checkOut: ""
    };
    setFormData(updatedForm);
    const access_token = localStorage.getItem("accessToken");
    await createEmployeeAttendance(updatedForm, access_token, "check-in");
  };

  const handleCheckOut = async () => {
    if (checkInTime) {
      const now = new Date();
      const diff = now - checkInTime;
      setTotalWorked(prev => prev + diff);
      const updatedForm = {
        ...formData,
        checkOut: now.toISOString()
      };
      setFormData(updatedForm);
      const access_token = localStorage.getItem("accessToken");
      await createEmployeeAttendance(updatedForm, access_token, "check-out");
    }
    setIsCheckedIn(false);
    setCheckInTime(null);
    setStatus('Remote Out');
  };

  return (
    <div className="w-full flex flex-col items-center justify-center space-y-2">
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
    </div>
  );
}

export default CheckInCheckOut;