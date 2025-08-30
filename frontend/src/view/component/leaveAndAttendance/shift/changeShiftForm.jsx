import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import employeeStoreManagements from "../../../../store/tdPayroll/employee";
import { useParams } from "react-router-dom";

function ChangeShiftForm({ setShowModal, selectedShift }) {
  const { getEmployeeOverview, employeeShiftData } = employeeStoreManagements();
  const { id } = useParams();
  const [formData, setFormData] = useState({
    shiftName: '',
    fromDate: '',
    toDate: '',
    reason: ''
  });

  useEffect(() => {
    if (!employeeShiftData) {
      const access_token = localStorage.getItem("accessToken");
      getEmployeeOverview(access_token, "shift", id);
    }
  }, []);

  useEffect(() => {
    if (selectedShift) {
      setFormData({
        shiftName: selectedShift.shiftName || 'FTP Testing Shift',
        fromDate: selectedShift.date.format('YYYY-MM-DD'),
        toDate: selectedShift.date.format('YYYY-MM-DD'),
        reason: ''
      });
    }
  }, [selectedShift]);

  const shiftOptions = [
    'FTP Testing Shift',
    'Morning Shift',
    'Evening Shift',
    'Night Shift',
    'Flexible Shift'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.shiftName || !formData.fromDate || !formData.toDate) {
      toast.error('Please fill all required fields');
      return;
    }
    console.log('Form submitted:', formData);
    toast.success('Shift updated successfully');
    setShowModal(false);
  };

  const handleClose = () => {
    setShowModal(false);
  };

  return (
    <div className="w-full bg-white px-5 pb-5 space-y-6 rounded-lg">
      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Shift Name */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Shift name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              value={formData.shiftName}
              onChange={(e) => handleInputChange('shiftName', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
              required
            >
              {shiftOptions.map((shift, index) => (
                <option key={index} value={shift}>
                  {shift}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* From Date */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            From <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="date"
              value={formData.fromDate}
              onChange={(e) => handleInputChange('fromDate', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        {/* To Date */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">To</label>
          <div className="relative">
            <input
              type="date"
              value={formData.toDate}
              onChange={(e) => handleInputChange('toDate', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Reason */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Reason</label>
          <textarea
            value={formData.reason}
            onChange={(e) => handleInputChange('reason', e.target.value)}
            placeholder="Reason"
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3 pt-4">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
          >
            Save Changes
          </button>
        </div>
      </form>

      {/* Current Shift Info */}
      {selectedShift && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="text-sm text-red-700 font-medium mb-1">Current Shift</div>
          <div className="text-sm text-red-600">
            {selectedShift.type} • {selectedShift.time}
          </div>
        </div>
      )}
    </div>
  );
}

export default ChangeShiftForm;