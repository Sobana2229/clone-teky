import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import weekday from 'dayjs/plugin/weekday';
import updateLocale from 'dayjs/plugin/updateLocale';
import weekOfYear from 'dayjs/plugin/weekOfYear';
import Modal from "react-modal";
import FormModal from '../../../component/formModal';
import { getWeekData } from '../../../../../helper/globalHelper';

dayjs.extend(weekday);
dayjs.extend(updateLocale);
dayjs.extend(weekOfYear);
dayjs.updateLocale('en', {
  weekStart: 1,
});

function ShiftEmployeeDetail() {
  const [currentWeek, setCurrentWeek] = useState(dayjs());
  const [employee] = useState({
    id: "TG:1",
    name: "risabem"
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedShift, setSelectedShift] = useState(null);
  const [weekDays, setWeekDays] = useState(getWeekData(currentWeek));

  const getShiftData = (date) => {
    const dayOfWeek = date.day();
    
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return null;
    }
    
    return {
      id: `shift_${date.format('YYYY-MM-DD')}`,
      type: 'Strict Shift (Late)',
      time: '9:00 AM - 6:00 PM',
      color: 'red',
      date: date,
      shiftName: 'FTP Testing Shift'
    };
  };

  const handleShiftClick = (shift, dayInfo) => {
    setSelectedShift({
      ...shift,
      date: dayInfo.fullDate,
      dayName: dayInfo.day
    });
    setShowModal(true);
  };


  useEffect(() => {
    setWeekDays(getWeekData(currentWeek));
  }, [currentWeek]);


  const goToPreviousWeek = () => {
    setCurrentWeek(prev => prev.subtract(1, 'week'));
  };

  const goToNextWeek = () => {
    setCurrentWeek(prev => prev.add(1, 'week'));
  };

  const goToCurrentWeek = () => {
    setCurrentWeek(dayjs());
  };


  const weekInfo = {
    start: currentWeek.startOf('week'),
    end: currentWeek.endOf('week'),
    month: currentWeek.format('MMMM YYYY'),
    weekNumber: currentWeek.week()
  };

  return (
    <div className="w-full h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-end">
          {/* Week Navigation */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <button 
                onClick={goToPreviousWeek}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <div className="text-center min-w-[200px]">
                <div className="font-semibold text-gray-800">{weekInfo.month}</div>
                <div className="text-sm text-gray-600">
                  Week {weekInfo.weekNumber} • {weekInfo.start.format('MMM DD')} - {weekInfo.end.format('MMM DD')}
                </div>
              </div>
              
              <button 
                onClick={goToNextWeek}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            
            <button 
              onClick={goToCurrentWeek}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
            >
              This Week
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          {/* Employee Header */}
          <div className="bg-gray-100 px-4 py-3 border-b">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Employee:</span>
              <span className="font-medium text-gray-800">{employee.id}</span>
              <span className="font-medium text-gray-800">{employee.name}</span>
            </div>
          </div>

          {/* Weekly Schedule */}
          <div className="overflow-x-auto">
            <div className="flex min-w-full">
              {/* Employee Column */}
              <div className="w-32 bg-gray-50 border-r">
                <div className="h-16 border-b bg-gray-100 flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">Employee</span>
                </div>
                <div className="h-24 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-sm font-medium text-gray-800">{employee.id}</div>
                    <div className="text-sm text-gray-600">{employee.name}</div>
                  </div>
                </div>
              </div>

              {/* Days Columns */}
              {weekDays.map((dayInfo, index) => {
                const shift = getShiftData(dayInfo.fullDate);
                
                return (
                  <div key={index} className="flex-1 min-w-40 border-r last:border-r-0">
                    {/* Day Header */}
                    <div className={`h-16 border-b flex flex-col items-center justify-center transition-colors ${
                      dayInfo.isToday 
                        ? 'bg-blue-100 text-blue-700' 
                        : dayInfo.isCurrentMonth 
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-gray-50 text-gray-400'
                    }`}>
                      <div className="text-sm font-medium">{dayInfo.day}</div>
                      <div className={`text-lg font-bold ${
                        dayInfo.isToday 
                          ? 'bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center' 
                          : ''
                      }`}>
                        {dayInfo.date}
                      </div>
                    </div>

                    {/* Shift Content */}
                    <div className="h-24 p-2 flex items-center justify-center">
                      {shift ? (
                        <div 
                          onClick={() => handleShiftClick(shift, dayInfo)}
                          className={`border rounded px-3 py-2 text-center w-full transition-all hover:shadow-md cursor-pointer ${
                            shift.color === 'red' 
                              ? 'bg-red-100 border-red-200 text-red-700 hover:bg-red-200' 
                              : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          <div className="text-xs font-medium mb-1">
                            {shift.type}
                          </div>
                          <div className="text-xs opacity-80">
                            {shift.time}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-gray-400 text-center">
                          No Shift
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={showModal}
        contentLabel="Full Screen Modal"
        ariaHideApp={false}
        style={{
          overlay: {
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            zIndex: 1000,
          },
          content: {
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            border: "none",
            backgroundColor: "transparent",
            padding: 0,
            margin: 0,
            overflow: "hidden",
          },
        }}>
        <FormModal
          setShowModal={setShowModal} 
          formFor={"shiftemployee"}
          titleForm={"Change Shift"}
        />
      </Modal>
    </div>
  );
}

export default ShiftEmployeeDetail;
