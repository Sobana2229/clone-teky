import { useState } from "react";
import ButtonReusable from "../buttonReusable";
import { 
  Coffee, 
  Timer, 
  CloudSnow, 
  Hamburger, 
  Lock,
  Bed,
  PaperPlaneRight,
  SmileyWink,
  Trash
} from "@phosphor-icons/react";
import { availableShifts, colorOptions } from "../../../../data/dummy";
import leaveAndAttendanceStoreManagements from "../../../store/tdPayroll/setting/leaveAndAttendance";
import { toast } from "react-toastify";

function FormAttendanceBreak({handleShowForm, section, data = {}, tempUuid, isUpdate=false}) {
  const { loading, createLeaveAndAttendance, fetchLeaveAndAttendance, updateLeaveAndAttendance } = leaveAndAttendanceStoreManagements();
  const [formData, setFormData] = useState({
    name: data.name || "",
    color: data.color || "#3B82F6",
    icon: data.icon || "Coffee",
    type: data.type || "paid",
    mode: data.mode || "automatic",
    allocateBreakTime: data.allocateBreakTime || "fixed-time",
    fromTime: data.fromTime || "09:00",
    toTime: data.toTime || "06:00",
    applicableShifts: data.applicableShifts || [],
    allowedDuration: data.allowedDuration || "09:00",
    timeSlots: data.timeSlots || [{ startTime: "", endTime: "" }],
    automaticallyMarkBreaks: data.automaticallyMarkBreaks || false
  });

  const [showDropdown, setShowDropdown] = useState({
    color: false,
    icon: false
  });
  const [showShiftDropdown, setShowShiftDropdown] = useState(false);
  const [newShiftName, setNewShiftName] = useState("");

  const availableIcons = [
    { name: "Coffee", component: Coffee },
    { name: "Timer", component: Timer },
    { name: "CloudSnow", component: CloudSnow },
    { name: "Hamburger", component: Hamburger },
    { name: "Lock", component: Lock },
    { name: "Bed", component: Bed },
    { name: "PaperPlaneRight", component: PaperPlaneRight },
    { name: "SmileyWink", component: SmileyWink }
  ];

  const toggleDropdown = (type) => {
    setShowDropdown(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleRadioChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleTimeSlotChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      timeSlots: prev.timeSlots.map((slot, i) => 
        i === index ? { ...slot, [field]: value } : slot
      )
    }));
  };

  const addTimeSlot = () => {
    setFormData(prev => ({
      ...prev,
      timeSlots: [...prev.timeSlots, { startTime: "", endTime: "" }]
    }));
  };

  const removeTimeSlot = (index) => {
    if (formData.timeSlots.length > 1) {
      setFormData(prev => ({
        ...prev,
        timeSlots: prev.timeSlots.filter((_, i) => i !== index)
      }));
    }
  };

  const addShift = (shiftName) => {
    if (shiftName && !formData.applicableShifts.includes(shiftName)) {
      setFormData(prev => ({
        ...prev,
        applicableShifts: [...prev.applicableShifts, shiftName]
      }));
    }
    setNewShiftName("");
    setShowShiftDropdown(false);
  };

  const removeShift = (shiftToRemove) => {
    setFormData(prev => ({
      ...prev,
      applicableShifts: prev.applicableShifts.filter(shift => shift !== shiftToRemove)
    }));
  };

  const handleSubmit = async () => {
    const access_token = localStorage.getItem("accessToken");
    let response;
    if(isUpdate){
      response = await updateLeaveAndAttendance(formData, access_token, "attendanceBreak", tempUuid);
    }else{
      response = await createLeaveAndAttendance(formData, access_token, "attendanceBreak");
    }
    if(response){
      await fetchLeaveAndAttendance(access_token, "attendanceBreak", 1);
      toast.success(response, {
        autoClose: 3000,
        closeButton: false,
        hideProgressBar: true,
        position: "top-center",
        theme: "colored"
      })
      handleShowForm("Break")
    }
  };

  const calculateDuration = () => {
    if (formData.fromTime && formData.toTime) {
      const from = new Date(`2000-01-01T${formData.fromTime}`);
      const to = new Date(`2000-01-01T${formData.toTime}`);
      if (to < from) {
        to.setDate(to.getDate() + 1);
      }
      const diffMs = to - from;
      const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      return `${diffHrs.toString().padStart(2, '0')}.${Math.floor(diffMins/60*100).toString().padStart(2, '0')} hrs`;
    }
    return "00.00 hrs";
  };

  const SelectedIconComponent = availableIcons.find(icon => icon.name === formData.icon)?.component || Coffee;

  return (
    <div className="w-full h-screen overflow-y-scroll flex items-start justify-normal pb-32">
      <div className="w-1/2">
        <div className="w-full space-y-6 bg-white p-6">
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-900">
              {isUpdate ? 'Edit Break' : 'Add Break'}
            </h2>
          </div>

          {/* Name, Color, and Icon */}
          <div className="flex items-center justify-start space-x-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter break name"
              />
            </div>

            {/* Color Picker - Separate */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Color
              </label>
              <div className="relative">
                <div 
                  className="w-10 h-10 rounded-lg border-2 border-gray-300 cursor-pointer"
                  style={{ backgroundColor: formData.color }}
                  onClick={() => toggleDropdown('color')}
                />
                {showDropdown.color && (
                  <div className="w-[200px] absolute z-30 top-full mt-2 bg-white border rounded-lg shadow-lg p-2">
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

            {/* Icon Picker - Separate */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Icon
              </label>
              <div className="relative">
                <div 
                  className="w-10 h-10 rounded-lg border-2 border-gray-300 cursor-pointer flex items-center justify-center hover:bg-gray-50"
                  onClick={() => toggleDropdown('icon')}
                >
                  <SelectedIconComponent size={20} color="#6B7280" />
                </div>
                {showDropdown.icon && (
                  <div className="w-[200px] absolute z-30 top-full mt-2 bg-white border rounded-lg shadow-lg p-2">
                    <div className="grid grid-cols-4 gap-2">
                      {availableIcons.map((icon) => {
                        const IconComponent = icon.component;
                        return (
                          <div
                            key={icon.name}
                            className={`w-8 h-8 rounded cursor-pointer border-2 hover:border-gray-400 transition-colors flex items-center justify-center ${
                              formData.icon === icon.name ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                            }`}
                            onClick={() => {
                              setFormData(prev => ({ ...prev, icon: icon.name }));
                              setShowDropdown(prev => ({ ...prev, icon: false }));
                            }}
                          >
                            <IconComponent size={16} color={formData.icon === icon.name ? '#3B82F6' : '#6B7280'} />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Type */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Type</label>
            <div className="flex space-x-6">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="type"
                  value="paid"
                  checked={formData.type === "paid"}
                  onChange={(e) => handleRadioChange("type", e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">Paid</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="type"
                  value="unpaid"
                  checked={formData.type === "unpaid"}
                  onChange={(e) => handleRadioChange("type", e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">Unpaid</span>
              </label>
            </div>
          </div>

          {/* Mode */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Mode</label>
            <div className="flex space-x-6">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="mode"
                  value="automatic"
                  checked={formData.mode === "automatic"}
                  onChange={(e) => handleRadioChange("mode", e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">Automatic</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="mode"
                  value="manual"
                  checked={formData.mode === "manual"}
                  onChange={(e) => handleRadioChange("mode", e.target.value)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700">Manual</span>
              </label>
            </div>
          </div>

          {/* Conditional rendering based on mode */}
          {formData.mode === "automatic" ? (
            <>
              {/* Allocate break time - Only for Automatic */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">Allocate break time</label>
                <div className="flex space-x-6">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="allocateBreakTime"
                      value="fixed-time"
                      checked={formData.allocateBreakTime === "fixed-time"}
                      onChange={(e) => handleRadioChange("allocateBreakTime", e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Fixed time</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="allocateBreakTime"
                      value="based-on-hours"
                      checked={formData.allocateBreakTime === "based-on-hours"}
                      onChange={(e) => handleRadioChange("allocateBreakTime", e.target.value)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Based on hours worked</span>
                  </label>
                </div>
              </div>

              {/* Start time - End time - Only for Automatic */}
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">Start time - End time</label>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-700">From <span className="text-red-500">*</span></label>
                    <input
                      type="time"
                      name="fromTime"
                      value={formData.fromTime}
                      onChange={handleChange}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-700">To <span className="text-red-500">*</span></label>
                    <input
                      type="time"
                      name="toTime"
                      value={formData.toTime}
                      onChange={handleChange}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div className="text-sm text-gray-600">
                    {calculateDuration()}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Manual Mode - Start time - End time Array */}
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">Start time - End time</label>
                <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                  {formData.timeSlots.map((slot, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        <label className="text-sm text-gray-700 w-20">Start time</label>
                        <input
                          type="time"
                          value={slot.startTime}
                          onChange={(e) => handleTimeSlotChange(index, 'startTime', e.target.value)}
                          placeholder="hh:mm AM/PM"
                          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <label className="text-sm text-gray-700 w-16">End time</label>
                        <input
                          type="time"
                          value={slot.endTime}
                          onChange={(e) => handleTimeSlotChange(index, 'endTime', e.target.value)}
                          placeholder="hh:mm AM/PM"
                          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTimeSlot(index)}
                        disabled={formData.timeSlots.length === 1}
                        className={`p-2 rounded-md ${
                          formData.timeSlots.length === 1 
                            ? 'text-gray-400 cursor-not-allowed' 
                            : 'text-red-600 hover:bg-red-50'
                        }`}
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  ))}
                  
                  {/* Add more time slot button */}
                  <button
                    type="button"
                    onClick={addTimeSlot}
                    className={`text-blue-600 text-sm hover:text-blue-800 ${formData.timeSlots?.length >= 3 && "hidden"}`}
                  >
                    + Add another time slot
                  </button>
                  
                  {/* Checkbox */}
                  <div className="flex items-center space-x-2 pt-2">
                    <input
                      type="checkbox"
                      name="automaticallyMarkBreaks"
                      checked={formData.automaticallyMarkBreaks}
                      onChange={handleChange}
                      disabled
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label className="text-sm text-gray-600">
                      Automatically mark breaks based on check-in and check-out entries
                    </label>
                  </div>
                </div>
              </div>

              {/* Allowed duration - Only for Manual */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Allowed duration <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  name="allowedDuration"
                  value={formData.allowedDuration}
                  onChange={handleChange}
                  className="w-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </>
          )}

          {/* Applicable shifts */}
          <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700">
              Applicable shifts <span className="text-red-500">*</span>
            </label>
            
            {/* Selected Shifts Tags */}
            <div className="h-fit p-3 border border-gray-300 rounded-md bg-white">
              <div className="flex flex-wrap gap-2">
                {formData.applicableShifts.map((shift, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                  >
                    {shift}
                    <button
                      type="button"
                      onClick={() => removeShift(shift)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              
              {/* Add New Shift Input */}
              <div className="relative">
                <input
                  type="text"
                  value={newShiftName}
                  onChange={(e) => setNewShiftName(e.target.value)}
                  onFocus={() => setShowShiftDropdown(true)}
                  className="w-full px-3 py-2 text-sm border-none focus:outline-none focus:ring-0"
                  placeholder={formData.applicableShifts.length === 0 ? "Type to search shifts..." : ""}
                />
                
                {/* Dropdown Options */}
                {showShiftDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-40 overflow-y-auto">
                    {availableShifts
                      .filter(shift => 
                        !formData.applicableShifts.includes(shift) &&
                        shift.toLowerCase().includes(newShiftName.toLowerCase())
                      )
                      .map((shift, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => addShift(shift)}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                        >
                          {shift}
                        </button>
                      ))}
                    {newShiftName && !availableShifts.some(shift => 
                      shift.toLowerCase().includes(newShiftName.toLowerCase())
                    ) && (
                      <button
                        type="button"
                        onClick={() => addShift(newShiftName)}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none text-blue-600"
                      >
                        Add "{newShiftName}"
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions - Fixed at bottom */}
          <div className="flex items-center justify-start space-x-4 p-6 border-t bg-white flex-shrink-0">
            <ButtonReusable 
              title={isUpdate ? 'Update Break' : 'Create Break'} 
              action={handleSubmit} 
              isBLue={true} 
            />
            <ButtonReusable 
              title={"Cancel"} 
              action={() => handleShowForm("Break")} 
              isBLue={false} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default FormAttendanceBreak;