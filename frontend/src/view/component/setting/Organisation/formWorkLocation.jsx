import { useState } from "react";

function FormWorkLocation({setShowModal}) {
  const [formData, setFormData] = useState({
    workLocationName: "",
    address1: "",
    address2: "",
    state: "",
    city: "",
    pincode: ""
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    console.log("Form saved:", formData);
  };

  const handleCancel = () => {
    setShowModal(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white">
      <div className="space-y-6">
        {/* Work Location Name */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Work Location Name
            <span className="text-red-500 ml-1">*</span>
          </label>
          <input
            type="text"
            name="workLocationName"
            value={formData.workLocationName}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter work location name"
          />
        </div>

        {/* Address */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Address
            <span className="text-red-500 ml-1">*</span>
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            placeholder="Enter address"
          />
        </div>

        {/* Address 2 */}
        <div className="space-y-2">
          <input
            type="text"
            name="address2"
            value={formData.address2}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="address 2"
          />
        </div>

        {/* State, City, Zip Code Row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <select
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value="Tamil Nadu">Tamil Nadu</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Kerala">Kerala</option>
              <option value="Andhra Pradesh">Andhra Pradesh</option>
            </select>
          </div>
          <div className="space-y-2">
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter city"
            />
          </div>
          <div className="space-y-2">
            <input
              type="text"
              name="zipCode"
              value={formData.zipCode}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Zip code"
            />
          </div>
        </div>

        {/* Info Message */}
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4 flex items-start space-x-3">
          <div className="flex-shrink-0 mt-0.5">
            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">i</span>
            </div>
          </div>
          <p className="text-sm text-blue-700">
            Labour Welfare Fund is applicable for Tamil Nadu. If you've not configured it yet, 
            configure it in Settings &gt; Statutory Components.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-6">
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
            >
              Save
            </button>
            {setShowModal && (
                <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2 bg-white text-gray-700 border duration-300 ease-in-out transition-all border-gray-300 rounded-md hover:bg-gray-50"
                >
                Cancel
                </button>
            )}
          </div>
          <p className="text-sm text-red-500">
            * indicates mandatory fields
          </p>
        </div>
      </div>
    </div>
  );
}

export default FormWorkLocation;