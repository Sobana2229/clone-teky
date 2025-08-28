import { useState, useEffect, useRef } from "react";
import { X } from "@phosphor-icons/react";
import CoreWorkingHours from "./shift/coreWorkingHours";
import Shift from "./shift/shift";
import ShiftMargin from "./shift/shiftMargin";
import ButtonReusable from "../buttonReusable";
import EligibilityCriteria from "./shift/eligibilityCriteria";

function FormShift({handleShowForm, section, data = {}, tempUuid, isUpdate=false}) {
  const [formData, setFormData] = useState({
    shiftName: data.shiftName || '',
    color: data.color || '#3B82F6',
    fromTime: data.fromTime || '09:00',
    toTime: data.toTime || '18:00',
    shiftMargin: data.shiftMargin || false,
    shiftMarginBefore: data.shiftMarginBefore || '',
    shiftMarginAfter: data.shiftMarginAfter || '',
    coreWorkingHours: data.coreWorkingHours || false,
    coreHoursSlots: data.coreHoursSlots || [{ from: '', to: '' }],
    restrictBreaksDuringCore: data.restrictBreaksDuringCore || false,
    weekendBasedOn: data.weekendBasedOn || 'location',
    defineWeekendDays: data.defineWeekendDays || false,
    halfWorkingDay: data.halfWorkingDay || false,
    weekendSchedule: data.weekendSchedule || {
      Sunday: { All: false, '1st': 'Full Day', '2nd': false, '3rd': false, '4th': false, '5th': false },
      Monday: { All: false, '1st': false, '2nd': false, '3rd': false, '4th': false, '5th': false },
      Tuesday: { All: false, '1st': false, '2nd': false, '3rd': false, '4th': false, '5th': false },
      Wednesday: { All: false, '1st': false, '2nd': false, '3rd': false, '4th': false, '5th': false },
      Thursday: { All: false, '1st': false, '2nd': false, '3rd': false, '4th': false, '5th': false },
      Friday: { All: false, '1st': false, '2nd': false, '3rd': false, '4th': false, '5th': false },
      Saturday: { All: false, '1st': false, '2nd': false, '3rd': false, '4th': false, '5th': false }
    },
    provideShiftAllowance: data.provideShiftAllowance || false,
    shiftAllowanceRate: data.shiftAllowanceRate || '',
    eligibilityCriteria: data.eligibilityCriteria || [
      { field: 'Locations', operator: 'is', value: '' }
    ]
  });
  const [showDropdown, setShowDropdown] = useState({});
  const dropdownRef = useRef(null);

  const colorOptions = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
    '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.relative') && !event.target.closest('.dropdown-content')) {
        setShowDropdown({});
      }
    };

    if (Object.keys(showDropdown).length > 0) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const toggleDropdown = (key) => {
    setShowDropdown(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const addCriteria = () => {
    setFormData(prev => ({
      ...prev,
      eligibilityCriteria: [...prev.eligibilityCriteria, { field: 'Locations', operator: 'is', value: '' }]
    }));
  };

  const removeCriteria = (index) => {
    setFormData(prev => ({
      ...prev,
      eligibilityCriteria: prev.eligibilityCriteria.filter((_, i) => i !== index)
    }));
  };

  const handleCriteriaChange = (index, field, value) => {
    const updatedCriteria = [...formData.eligibilityCriteria];
    updatedCriteria[index][field] = value;
    setFormData(prev => ({
      ...prev,
      eligibilityCriteria: updatedCriteria
    }));
    setShowDropdown({});
  };

  const addCoreHoursSlot = () => {
    setFormData(prev => ({
      ...prev,
      coreHoursSlots: [...prev.coreHoursSlots, { from: '', to: '' }]
    }));
  };

  const removeCoreHoursSlot = (index) => {
    setFormData(prev => ({
      ...prev,
      coreHoursSlots: prev.coreHoursSlots.filter((_, i) => i !== index)
    }));
  };

  const handleCoreHoursChange = (index, field, value) => {
    const updatedSlots = [...formData.coreHoursSlots];
    updatedSlots[index][field] = value;
    setFormData(prev => ({
      ...prev,
      coreHoursSlots: updatedSlots
    }));
  };

  const handleWeekendScheduleChange = (day, week, value) => {
    setFormData(prev => {
      const newWeekendSchedule = { ...prev.weekendSchedule };
      if (week === 'All') {
        if (value) {
          newWeekendSchedule[day] = {
            All: true,
            '1st': 'Full Day',
            '2nd': 'Full Day',
            '3rd': 'Full Day',
            '4th': 'Full Day',
            '5th': 'Full Day'
          };
        } else {
          newWeekendSchedule[day] = {
            All: false,
            '1st': false,
            '2nd': false,
            '3rd': false,
            '4th': false,
            '5th': false
          };
        }
      } else {
        newWeekendSchedule[day] = {
          ...newWeekendSchedule[day],
          [week]: value
        };
        if (newWeekendSchedule[day].All) {
          newWeekendSchedule[day].All = false;
        }
      }
      
      return {
        ...prev,
        weekendSchedule: newWeekendSchedule
      };
    });
  };

  const formatTimeRange = (fromTime, toTime) => {
    if (!fromTime || !toTime) return '';
    const formatTime = (time) => {
      const [hours, minutes] = time.split(':');
      const hour12 = hours % 12 || 12;
      const ampm = hours < 12 ? 'AM' : 'PM';
      return `${hour12}:${minutes} ${ampm}`;
    };
    return `${formatTime(fromTime)} - ${formatTime(toTime)}`;
  };

  const handleSubmit = async () => {
    console.log(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header - Fixed */}
        <div className="flex items-center justify-between p-6 border-b bg-white flex-shrink-0">
          <h2 className="text-xl font-semibold text-gray-800">
            {isUpdate ? 'Update Shift' : 'Create New Shift'}
          </h2>
          <button 
            onClick={handleShowForm}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            {/* Shift Name and Color */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Shift name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="shiftName"
                  value={formData.shiftName}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter shift name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color
                </label>
                <div className="relative">
                  <div 
                    className="w-10 h-10 rounded-lg border-2 border-gray-300 cursor-pointer"
                    style={{ backgroundColor: formData.color }}
                    onClick={() => toggleDropdown('color')}
                  />
                  {showDropdown.color && (
                    <div className="absolute z-30 top-full mt-2 bg-white border rounded-lg shadow-lg p-2">
                      <div className="grid grid-cols-4 gap-2">
                        {colorOptions.map((color, index) => (
                          <div
                            key={index}
                            className="w-8 h-8 rounded cursor-pointer border-2 border-gray-300 hover:border-gray-400 transition-colors"
                            style={{ backgroundColor: color }}
                            onClick={() => {
                              setFormData(prev => ({ ...prev, color }));
                              setShowDropdown(prev => ({ ...prev, color: false }));
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Time Range */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  From <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  name="fromTime"
                  value={formData.fromTime}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  To <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  name="toTime"
                  value={formData.toTime}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              {/* Shift Margin Section */}
              <ShiftMargin formData={formData} handleChange={handleChange} formatTimeRange={formatTimeRange}/>
              {/* Core Working Hours Section */}
              <CoreWorkingHours formData={formData} handleCoreHoursChange={handleCoreHoursChange} handleChange={handleChange} addCoreHoursSlot={addCoreHoursSlot} removeCoreHoursSlot={removeCoreHoursSlot} />
            </div>

            {/* Weekend Based On */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Weekends are based on
              </label>
              <div className="flex space-x-6">
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="location"
                    name="weekendBasedOn"
                    value="location"
                    checked={formData.weekendBasedOn === 'location'}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <label htmlFor="location" className="ml-2 text-sm text-gray-900">
                    Location
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="shift"
                    name="weekendBasedOn"
                    value="shift"
                    checked={formData.weekendBasedOn === 'shift'}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <label htmlFor="shift" className="ml-2 text-sm text-gray-900">
                    Shift
                  </label>
                </div>
              </div>

              {/* Weekend Configuration for Shift */}
              {formData.weekendBasedOn === 'shift' && (
                <Shift formData={formData} handleChange={handleChange} handleWeekendScheduleChange={handleWeekendScheduleChange} />
              )}
            </div>

            {/* Shift Allowance */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="provideShiftAllowance"
                  name="provideShiftAllowance"
                  checked={formData.provideShiftAllowance}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="provideShiftAllowance" className="text-sm font-medium text-gray-900">
                  Provide shift allowance
                </label>
              </div>

              {/* Shift Allowance Rate */}
              {formData.provideShiftAllowance && (
                <div className="ml-7 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rate per day
                  </label>
                  <input
                    type="text"
                    name="shiftAllowanceRate"
                    value={formData.shiftAllowanceRate || ''}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter rate per day"
                  />
                </div>
              )}
            </div>

            {/* Eligibility Criteria */}
            <EligibilityCriteria formData={formData} toggleDropdown={toggleDropdown} handleCriteriaChange={handleCriteriaChange} removeCriteria={removeCriteria} dropdownRef={dropdownRef} showDropdown={showDropdown} addCriteria={addCriteria} />

            {/* Warning Message */}
            {formData.weekendBasedOn === 'shift' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  Shift based weekends override location based weekends
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Form Actions - Fixed at bottom */}
        <div className="flex items-center justify-start space-x-4 p-6 border-t bg-white flex-shrink-0">
          <ButtonReusable title={"Cancel"} action={handleShowForm} />
          <ButtonReusable title={isUpdate ? 'Update Shift' : 'Create Shift'} action={handleSubmit} isBLue={false} />
        </div>
      </div>
    </div>
  );
}

export default FormShift;