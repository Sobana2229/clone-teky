import { useState, useEffect, useRef } from "react";
import { X } from "@phosphor-icons/react";
import CoreWorkingHours from "./shift/coreWorkingHours";
import Shift from "./shift/shift";
import ShiftMargin from "./shift/shiftMargin";
import ButtonReusable from "../buttonReusable";
import EligibilityCriteria from "./shift/eligibilityCriteria";
import leaveAndAttendanceStoreManagements from "../../../store/tdPayroll/setting/leaveAndAttendance";
import { toast } from "react-toastify";

function FormAttendance({handleShowForm, section, data = {}, tempUuid, isUpdate=false}) {
  const { fetchWorkLocationOptions, workLocationOptions, loading, createLeaveAndAttendance, fetchLeaveAndAttendance, updateLeaveAndAttendance } = leaveAndAttendanceStoreManagements();
  
  const [formData, setFormData] = useState({
    settingsName: data.settingsName || "",
    applicableTo: data.applicableTo || "Shift",
    selectValue: data.selectValue || "",
    workingHoursCalculation: data.workingHoursCalculation || "every-valid-check",
    expectedHoursMode: data.expectedHoursMode || "strict",
    hoursSettingMode: data.hoursSettingMode || "shift-hours",
    fullDayHours: data.fullDayHours || "08:00",
    halfDayHours: data.halfDayHours || "04:00",
    expectedHoursPerDay: data.expectedHoursPerDay || "00:00",
    // New fields
    allowOvertimeAndDeviation: data.allowOvertimeAndDeviation || false,
    imposeMaximumHoursPerDay: data.imposeMaximumHoursPerDay || false,
    maxHoursPerDay: data.maxHoursPerDay || "08:00",
    roundOff: data.roundOff || false,
    roundOffFirstCheckIn: data.roundOffFirstCheckIn || "",
    roundOffLastCheckOut: data.roundOffLastCheckOut || "",
    roundOffWorkedHours: data.roundOffWorkedHours || "",
    gracePeriodPolicy: data.gracePeriodPolicy || false,
  });

  const [showDropdown, setShowDropdown] = useState(false);
  const [showSelectDropdown, setShowSelectDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const selectDropdownRef = useRef(null);

  const applicableToOptions = ["Shift", "Department", "Employment Type", "User Specific", "General"];
  const selectOptions = ["Option 1", "Option 2", "Option 3"];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
      if (selectDropdownRef.current && !selectDropdownRef.current.contains(event.target)) {
        setShowSelectDropdown(false);
      }
    };
    
    if (showDropdown || showSelectDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown, showSelectDropdown]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleRadioChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleToggleChange = (name) => {
    setFormData((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleDropdownSelect = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (field === 'applicableTo') {
      setShowDropdown(false);
    } else if (field === 'selectValue') {
      setShowSelectDropdown(false);
    }
  };

  const handleSubmit = async () => {
    console.log(formData);
  };

  return (
    <div className="w-full h-screen overflow-y-scroll  flex items-start justify-normal pb-32">
      <div className="w-full max-w-4xl space-y-6 bg-white p-6">
        {/* Settings Name */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Settings name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="settingsName"
            value={formData.settingsName}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter settings name"
          />
        </div>

        {/* Applicable To */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Applicable to <span className="text-red-500">*</span>
          </label>
          <div className="flex space-x-3">
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setShowDropdown(!showDropdown)}
                className="bg-gray-100 border border-gray-300 rounded-md px-4 py-2 text-left focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[120px]"
              >
                {formData.applicableTo}
                <svg className="inline ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {showDropdown && (
                <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto">
                  {applicableToOptions.map((option) => (
                    <div
                      key={option}
                      onClick={() => handleDropdownSelect('applicableTo', option)}
                      className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-50"
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <span className="flex items-center text-gray-600">is</span>

            <div className="relative flex-1" ref={selectDropdownRef}>
              <button
                type="button"
                onClick={() => setShowSelectDropdown(!showSelectDropdown)}
                className="w-full bg-white border border-gray-300 rounded-md px-4 py-2 text-left focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {formData.selectValue || "Select"}
                <svg className="inline ml-2 h-4 w-4 float-right mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {showSelectDropdown && (
                <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto">
                  {selectOptions.map((option) => (
                    <div
                      key={option}
                      onClick={() => handleDropdownSelect('selectValue', option)}
                      className="cursor-pointer select-none relative py-2 pl-3 pr-9 hover:bg-blue-50"
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Policy Priority Info */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <p className="text-sm text-gray-700">
            Employee attendance-policy applicability priority order: User specific, Employment type-based, Department-based, Shift-based, and General attendance policy
          </p>
        </div>

        {/* Working Hours Section */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Working hours</h3>
            <p className="text-sm text-gray-600 mb-6">Define how you want working hours to be calculated in your organization</p>
          </div>

          {/* Calculate total working hours from */}
          <div className="space-y-4">
            <h4 className="text-base font-medium text-gray-800">Calculate total working hours from</h4>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="workingHoursCalculation"
                  value="first-last-check"
                  checked={formData.workingHoursCalculation === "first-last-check"}
                  onChange={(e) => handleRadioChange("workingHoursCalculation", e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">First check-in and last check-out</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="workingHoursCalculation"
                  value="every-valid-check"
                  checked={formData.workingHoursCalculation === "every-valid-check"}
                  onChange={(e) => handleRadioChange("workingHoursCalculation", e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">Every valid check-in and check-out</span>
              </label>
            </div>
          </div>

          {/* Expected hours per day */}
          <div className="space-y-4">
            <h4 className="text-base font-medium text-gray-800">Expected hours per day</h4>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="expectedHoursMode"
                  value="strict"
                  checked={formData.expectedHoursMode === "strict"}
                  onChange={(e) => handleRadioChange("expectedHoursMode", e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">Strict mode</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="expectedHoursMode"
                  value="lenient"
                  checked={formData.expectedHoursMode === "lenient"}
                  onChange={(e) => handleRadioChange("expectedHoursMode", e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">Lenient mode</span>
              </label>
            </div>

            {/* Conditional Content for Strict Mode */}
            {formData.expectedHoursMode === "strict" && (
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4 space-y-4">
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="hoursSettingMode"
                      value="set-manually"
                      checked={formData.hoursSettingMode === "set-manually"}
                      onChange={(e) => handleRadioChange("hoursSettingMode", e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Set manually</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="hoursSettingMode"
                      value="shift-hours"
                      checked={formData.hoursSettingMode === "shift-hours"}
                      onChange={(e) => handleRadioChange("hoursSettingMode", e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Shift hours</span>
                  </label>
                </div>

                <div className="space-y-4">
                  {formData.hoursSettingMode === "shift-hours" ? (
                    <>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-700 min-w-[80px]">Full day :</span>
                        <span className="text-sm text-gray-500">Duration of the shift</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-700 min-w-[80px]">Half day :</span>
                        <span className="text-sm text-gray-500">Half of the shift duration</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-700 min-w-[80px]">Full day <span className="text-red-500">*</span></span>
                        <input
                          type="text"
                          name="fullDayHours"
                          value={formData.fullDayHours}
                          onChange={handleChange}
                          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-24"
                        />
                        <span className="text-sm text-gray-500">hours</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-700 min-w-[80px]">Half day <span className="text-red-500">*</span></span>
                        <input
                          type="text"
                          name="halfDayHours"
                          value={formData.halfDayHours}
                          onChange={handleChange}
                          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-24"
                        />
                        <span className="text-sm text-gray-500">hours</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Conditional Content for Lenient Mode */}
            {formData.expectedHoursMode === "lenient" && (
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4 space-y-4">
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="hoursSettingMode"
                      value="set-manually"
                      checked={formData.hoursSettingMode === "set-manually"}
                      onChange={(e) => handleRadioChange("hoursSettingMode", e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Set manually</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="hoursSettingMode"
                      value="shift-hours"
                      checked={formData.hoursSettingMode === "shift-hours"}
                      onChange={(e) => handleRadioChange("hoursSettingMode", e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Shift hours</span>
                  </label>
                </div>

                <div className="space-y-4">
                  {formData.hoursSettingMode === "shift-hours" ? (
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-700">Expected hours per day :</span>
                      <span className="text-sm text-gray-500">Duration of the shift</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-700">Expected hours per day <span className="text-red-500">*</span></span>
                      <input
                        type="text"
                        name="expectedHoursPerDay"
                        value={formData.expectedHoursPerDay}
                        onChange={handleChange}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-24"
                      />
                      <span className="text-sm text-gray-500">hours</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Additional Options */}
          <div className="space-y-6 border-t pt-6">
            {/* Allow overtime and deviation */}
            <div className="space-y-2">
              <label className="flex items-start">
                <input
                  type="checkbox"
                  name="allowOvertimeAndDeviation"
                  checked={formData.allowOvertimeAndDeviation}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-0.5"
                />
                <div className="ml-2">
                  <span className="text-sm font-medium text-gray-700">Allow overtime and deviation</span>
                  <p className="text-sm text-gray-500 mt-1">If allowed, the system will calculate the extra and deficit time based on logged hours</p>
                </div>
              </label>
            </div>

            {/* Impose maximum hours per day */}
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="imposeMaximumHoursPerDay"
                  checked={formData.imposeMaximumHoursPerDay}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm font-medium text-gray-700">Impose maximum hours per day</span>
              </label>

              {formData.imposeMaximumHoursPerDay && (
                <div className="ml-6 bg-gray-50 p-4 rounded-md">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-700">Per Day <span className="text-red-500">*</span></span>
                    <input
                      type="text"
                      name="maxHoursPerDay"
                      value={formData.maxHoursPerDay}
                      onChange={handleChange}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-24"
                    />
                    <span className="text-sm text-gray-500">hours</span>
                  </div>
                </div>
              )}
            </div>

            {/* Round-off */}
            <div className="space-y-3">
              <label className="flex items-start">
                <input
                  type="checkbox"
                  name="roundOff"
                  checked={formData.roundOff}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-0.5"
                />
                <div className="ml-2">
                  <span className="text-sm font-medium text-gray-700">Round-off</span>
                  <p className="text-sm text-gray-500 mt-1">Round-off lets you adjust the first check-in, last check-out and working hours based on the minutes you configure for each</p>
                </div>
              </label>

              {formData.roundOff && (
                <div className="ml-6 bg-gray-50 p-4 rounded-md space-y-4">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-700 min-w-[200px]">Round off first check-in by up to</span>
                    <input
                      type="text"
                      name="roundOffFirstCheckIn"
                      value={formData.roundOffFirstCheckIn}
                      onChange={handleChange}
                      placeholder="minutes"
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-20"
                    />
                    <span className="text-sm text-gray-500">minutes</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-700 min-w-[200px]">Round off last check-out by up to</span>
                    <input
                      type="text"
                      name="roundOffLastCheckOut"
                      value={formData.roundOffLastCheckOut}
                      onChange={handleChange}
                      placeholder="minutes"
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-20"
                    />
                    <span className="text-sm text-gray-500">minutes</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-700 min-w-[200px]">Round off worked hours by up to</span>
                    <input
                      type="text"
                      name="roundOffWorkedHours"
                      value={formData.roundOffWorkedHours}
                      onChange={handleChange}
                      placeholder="minutes"
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-20"
                    />
                    <span className="text-sm text-gray-500">minutes</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Grace period policy */}
          <div className="border-t pt-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Grace period policy</h3>
                <p className="text-sm text-gray-600 mt-2">A grace period policy lets you set rules and define the number of deviations allowed for an employee to come in late, stay at work for less time, and leave early from work</p>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => handleToggleChange('gracePeriodPolicy')}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    formData.gracePeriodPolicy ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      formData.gracePeriodPolicy ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
                <span className="text-sm font-medium text-gray-700">Grace period policy</span>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end space-x-3 pt-6">
          <ButtonReusable title={"save"} action={handleSubmit} />
          <ButtonReusable title={"cancel"} action={() => handleShowForm()} isBLue={false} />
        </div>
      </div>
    </div>
  );
}

export default FormAttendance;
