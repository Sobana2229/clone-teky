import { useEffect, useState } from "react";
import configurationStoreManagements from "../../../../store/tdPayroll/configuration";
import { CaretDownIcon } from "@phosphor-icons/react";
import authStoreManagements from "../../../../store/tdPayroll/auth";
import organizationStoreManagements from "../../../../store/tdPayroll/setting/organization";
import { toast } from "react-toastify";

function FormWorkLocation({setClose, data, uuid, setUuid, onUpdateSuccess}) {  
  const { createOrganizationSetting, fetchOrganizationSetting, updateOrganizationSetting } = organizationStoreManagements();
  const { user } = authStoreManagements();
  const { 
    fetchStateData,
    stateData,
    fetchCityData,
    city 
  } = configurationStoreManagements();
  const [formData, setFormData] = useState({
    workLocationName: "",
    addressLine1: "",
    addressLine2: "",
    state: "",
    city: "",
    pincode: ""
  });

  useEffect(() => {
    if (data && uuid) {
      setFormData(data);
      if (data.state) {
        fetchCityData(data.state);
      }
    } else if (!uuid) {
      setFormData({
        workLocationName: "",
        addressLine1: "",
        addressLine2: "",
        state: "",
        city: "",
        pincode: ""
      });
    }
  }, [data, uuid]);

  useEffect(() => {
    if (stateData?.length === 0) {
        fetchStateList();
    }
  }, [stateData?.length, fetchStateData]);

  const fetchStateList = async () => {
    const countryId = user?.organization?.organizationDetail?.countryId;
    await fetchStateData(countryId);
  }
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStateSelect = async (e) => {
    const value = e.target.value;
    if (value) {
      setFormData(prev => ({
        ...prev,
        state: value,
        city: ""
      }));
      await fetchCityData(value);
    } else {
      setFormData(prev => ({
        ...prev,
        state: '',
        city: ''
      }));
    }
  };

  const handleCitySelect = (e) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      city: value
    }));
  };

  const handleSave = async () => {
    const access_token = localStorage.getItem("accessToken");
    const body = {
      ...formData,
      state: Number(formData.state),
      city: Number(formData.city)
    }
    
    let response;
    try {
      if (uuid) {
        response = await updateOrganizationSetting(body, "work-location", access_token, uuid);
      } else {
        response = await createOrganizationSetting(body, "work-location", access_token);
      }  
      
      if(response) {
        if (onUpdateSuccess) {
          await onUpdateSuccess();
        } else {
          await fetchOrganizationSetting("work-location", access_token);
        }
        toast.success(typeof response === 'string' ? response : "Data saved successfully", {
          autoClose: 3000,
          closeButton: false,
          hideProgressBar: true,
          position: "top-center",
          theme: "colored"
        });
        if (setUuid) {
          setUuid("");
        }
        setClose(false);
      }
    } catch (error) {
      toast.error("Failed to save data", {
        autoClose: 3000,
        closeButton: false,
        hideProgressBar: true,
        position: "top-center",
        theme: "colored"
      });
    }
  };

  const handleCancel = () => {
    setClose(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white">
      <div className="space-y-5">
        {/* Work Location Name */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Work Location Name
            <span className="text-blue-500 ml-1">*</span>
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

        {/* address */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Address
              <span className="text-blue-500 ml-1">*</span>
            </label>
            <input
              type="text"
              name="addressLine1"
              value={formData.addressLine1}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="address 1"
            />
          </div>

          <div className="">
            <input
              type="text"
              name="addressLine2"
              value={formData.addressLine2}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="address 2"
            />
          </div>
        </div>

        {/* State, City, Pincode */}
        <div className="grid grid-cols-3 gap-3">
          <div className="relative">
            <select
              value={formData.state}
              onChange={handleStateSelect}
              className="w-full p-3 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              style={{ textOverflow: 'ellipsis' }}
            >
              <option value="" disabled hidden>Select District</option>
                {stateData?.map((state) => (
                  <option key={state?.id} value={state?.id}>{state?.name}</option> 
                ))}
            </select>
            <CaretDownIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              value={formData.city}
              onChange={handleCitySelect}
              disabled={!formData.state}
              className="w-full p-3 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="" disabled hidden>Select City</option>
                {city?.map((cityItem) => (
                  <option key={cityItem?.id} value={cityItem?.id}>{cityItem?.name}</option> 
                ))}
            </select>
            <CaretDownIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
          </div>

          <input
            type="text"
            name="pincode"
            value={formData.pincode}
            onChange={handleInputChange}
            placeholder="600013"
            className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-6 border-t">
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Save
            </button>
            {setClose && (
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2 bg-white text-gray-700 border duration-300 ease-in-out transition-all border-gray-300 rounded-md hover:bg-gray-50"
                >
                Cancel
              </button>
            )}
          </div>
          <p className="text-sm text-blue-500">
            * indicates mandatory fields
          </p>
        </div>
      </div>
    </div>
  );
}

export default FormWorkLocation;