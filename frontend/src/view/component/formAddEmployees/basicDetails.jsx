import { useEffect, useState } from "react";
import { employeeGender } from "../../../../data/dummy";
import ButtonReusable from "../buttonReusable";
import Modal from "react-modal";
import Select from "react-select";
import FormModal from "../formModal";
import organizationStoreManagements from "../../../store/tdPayroll/setting/organization";
import { toast } from "react-toastify";
import employeeStoreManagements from "../../../store/tdPayroll/employee";

function BasicDetails({cancel, setStep, step}) {
  const { 
    designationList, 
    departementList, 
    createOrganizationSetting, 
    fetchOrganizationSetting, 
    workLocation 
  } = organizationStoreManagements();
  const { creatEmployee, loading } = employeeStoreManagements();
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    employeeId: "",
    joinDate: "",
    email: "",
    phoneNumber: "",
    gender: "",
    workLocationUuid: "",
    designationUuid: "",
    departementUuid: "",
    isEnablePortalAccess: false,
    stepComplated: Number(step)
  });
  const [modalWorkLocations, setModalWorkLocations] = useState(false);
  const [modalDesignation, setModalDesignation] = useState(false);
  const [modalDepartement, setModalDepartement] = useState(false);

  useEffect(() => {
    if(designationList?.length === 0) {
      const access_token = localStorage.getItem("accessToken");
      fetchOrganizationSetting("designation", access_token);
    }
  }, []);

  useEffect(() => {
    if(departementList?.length === 0) {
      const access_token = localStorage.getItem("accessToken");
      fetchOrganizationSetting("departement", access_token);
    }
  }, []);

  useEffect(() => {
    if(workLocation?.length === 0) {
      const access_token = localStorage.getItem("accessToken");
      fetchOrganizationSetting("work-location", access_token);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const submitFormBasicDetails = async () => {
    const access_token = localStorage.getItem("accessToken");
    const response = await creatEmployee(formData, access_token)
    if(response){
      toast.success(response, {
        autoClose: 3000,
        closeButton: false,
        hideProgressBar: true,
        position: "top-center",
        theme: "colored"
      })
      setStep(2)
      setFormData({
        firstName: "",
        middleName: "",
        lastName: "",
        employeeId: "",
        joinDate: "",
        email: "",
        phoneNumber: "",
        gender: "",
        workLocationUuid: "",
        designationUuid: "",
        departementUuid: "",
        isEnablePortalAccess: false,
        stepComplated: Number(step)
      });
    }
  }

  const CustomOptionDesignation = (props) => {
    const { data, innerRef, innerProps } = props;
    if (data.value === 'create-new-data') {
      return (
        <div
          ref={innerRef}
          {...innerProps}
          className="flex items-center space-x-2 p-3 text-blue-600 hover:bg-blue-50 cursor-pointer border-t"
          onClick={() => setModalDesignation(true)}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>New Designation</span>
        </div>
      );
    }

    return (
      <div
        ref={innerRef}
        {...innerProps}
        className={`p-3 cursor-pointer ${
          props.isSelected ? 'bg-blue-600 text-white' : props.isFocused ? 'bg-blue-50' : 'hover:bg-gray-50'
        }`}
      >
        {data.label}
      </div>
    );
  };

  const CustomOptionDepartement = (props) => {
    const { data, innerRef, innerProps } = props;
    if (data.value === 'create-new-data') {
      return (
        <div
          ref={innerRef}
          {...innerProps}
          className="flex items-center space-x-2 p-3 text-blue-600 hover:bg-blue-50 cursor-pointer border-t"
          onClick={() => setModalDepartement(true)}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>New Departement</span>
        </div>
      );
    }

    return (
      <div
        ref={innerRef}
        {...innerProps}
        className={`p-3 cursor-pointer ${
          props.isSelected ? 'bg-blue-600 text-white' : props.isFocused ? 'bg-blue-50' : 'hover:bg-gray-50'
        }`}
      >
        {data.label}
      </div>
    );
  };

  const CustomOptionWorkLocation = (props) => {
    const { data, innerRef, innerProps } = props;
    if (data.value === 'create-new-data') {
      return (
        <div
          ref={innerRef}
          {...innerProps}
          className="flex items-center space-x-2 p-3 text-blue-600 hover:bg-blue-50 cursor-pointer border-t"
          onClick={() => setModalWorkLocations(true)}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>New Work Location</span>
        </div>
      );
    }

    return (
      <div
        ref={innerRef}
        {...innerProps}
        className={`p-3 cursor-pointer ${
          props.isSelected ? 'bg-blue-600 text-white' : props.isFocused ? 'bg-blue-50' : 'hover:bg-gray-50'
        }`}
      >
        {data.label}
      </div>
    );
  };

  const handleWorkLocationSelect = async (selectedOption) => {
    if(selectedOption.value == "create-new-data"){
      setModalWorkLocations(!modalWorkLocations);
    }else{
      setFormData(prev => ({
        ...prev,
        workLocationUuid: selectedOption.value,
      }));
    }
  };

  const handleDepartementSelect = async (selectedOption) => {
    if(selectedOption.value == "create-new-data"){
      setModalDepartement(!modalDepartement);
    }else{
      setFormData(prev => ({
        ...prev,
        departementUuid: selectedOption.value,
      }));
    }
  };

  const handleDesignationSelect = async (selectedOption) => {
    if(selectedOption.value == "create-new-data"){
      setModalDesignation(!modalDesignation);
    }else{
      setFormData(prev => ({
        ...prev,
        designationUuid: selectedOption.value,
      }));
    }
  };

  const handleDesignationSubmit = async (name) => {
    const formData = { name }
    const access_token = localStorage.getItem("accessToken");
    const response = await createOrganizationSetting(formData, "designation", access_token);
    if(response){
      await fetchOrganizationSetting("designation", access_token);
      toast.success(response, {
        autoClose: 3000,
        closeButton: false,
        hideProgressBar: true,
        position: "top-center",
        theme: "colored"
      })
      setModalDesignation(false);
    }
  }

  const handleDepartementSubmit = async (name) => {
    const formData = { name }
    const access_token = localStorage.getItem("accessToken");
    const response = await createOrganizationSetting(formData, "departement", access_token);
    if(response){
      await fetchOrganizationSetting("departement", access_token);
      toast.success(response, {
        autoClose: 3000,
        closeButton: false,
        hideProgressBar: true,
        position: "top-center",
        theme: "colored"
      })
      setModalDepartement(false);
    }
  }
  return (
    <>
      <div className="w-[60%] h-fit flex flex-col items-center justify-center pt-10 space-y-10">
        <div className="w-full space-y-3">
          <label htmlFor="">Employee Name<span className="text-red-500">*</span></label>
          <div className="w-full flex items-center justify-start space-x-3">
            <input
              type="text"
              name="firstName"
              placeholder="first name"
              className="w-1/3 px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
              value={formData.firstName}
              onChange={handleChange}
            />
            <input
              type="text"
              name="middleName"
              placeholder="middle name"
              className="w-1/3 px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
              value={formData.middleName}
              onChange={handleChange}
            />
            <input
              type="text"
              name="lastName"
              placeholder="last name"
              className="w-1/3 px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
              value={formData.lastName}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="w-full flex items-center justify-center space-x-3">
          <div className="w-1/2 flex flex-col items-start justify-center">
            <label htmlFor="">Employee ID<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="employeeId"
              placeholder="employee id"
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
              value={formData.employeeId}
              onChange={handleChange}
            />
          </div>
          <div className="w-1/2 flex flex-col items-start justify-center">
            <label htmlFor="">Date of Joining<span className="text-red-500">*</span></label>
            <input
              type="date"
              name="joinDate"
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
              value={formData.joinDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="w-full flex items-center justify-center space-x-3">
          <div className="w-1/2 flex flex-col items-start justify-center">
            <label htmlFor="">Work Email<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="email"
              placeholder="work email"
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div className="w-1/2 flex flex-col items-start justify-center">
            <label htmlFor="">Mobile Number<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="phoneNumber"
              placeholder="mobile number"
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
              value={formData.phoneNumber}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="w-full flex items-center justify-center space-x-3">
          <div className="w-1/2 flex flex-col items-start justify-center">
            <label htmlFor="">Gender<span className="text-red-500">*</span></label>
            <select
              name="gender"
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="" disabled hidden>Select Gender</option>
              {employeeGender?.map((gender, idx) => (
                <option key={idx} value={gender} className="capitalize">{gender}</option>
              ))}
            </select>
          </div>
          <div className="w-1/2 flex flex-col items-start justify-center">
            <label htmlFor="">Work Location<span className="text-red-500">*</span></label>
            <Select
              options={workLocation}
              onChange={handleWorkLocationSelect}
              className='w-full bg-transparent border focus:ring-0 outline-none text-sm rounded-lg'
              classNames={{
                control: () =>
                  "!rounded-none !rounded-lg !border !border-gray-300 !bg-white !shadow-none !h-full",
                valueContainer: () => "!px-2 !py-1",
                indicatorsContainer: () => "!px-1",
              }}
              styles={{
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
              }}
              components={{ Option: CustomOptionWorkLocation }}
              menuPortalTarget={document.body}
              filterOption={(option, rawInput) => {
                if (option.value === "create-new-data") {
                  return true;
                }
                return option.label.toLowerCase().includes(rawInput.toLowerCase());
              }}
            />
          </div>
        </div>

        <div className="w-full flex items-center justify-center space-x-3">
          <div className="w-1/2 flex flex-col items-start justify-center">
            <label htmlFor="">Designation<span className="text-red-500">*</span></label>
            <Select
              options={designationList}
              onChange={handleDesignationSelect}
              className='w-full bg-transparent border focus:ring-0 outline-none text-sm rounded-lg'
              classNames={{
                control: () =>
                  "!rounded-none !rounded-lg !border !border-gray-300 !bg-white !shadow-none !h-full",
                valueContainer: () => "!px-2 !py-1",
                indicatorsContainer: () => "!px-1",
              }}
              styles={{
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
              }}
              components={{ Option: CustomOptionDesignation }}
              menuPortalTarget={document.body}
              filterOption={(option, rawInput) => {
                if (option.value === "create-new-data") {
                  return true;
                }
                return option.label.toLowerCase().includes(rawInput.toLowerCase());
              }}
            />
          </div>
          <div className="w-1/2 flex flex-col items-start justify-center">
            <label htmlFor="">Departement<span className="text-red-500">*</span></label>
            <Select
              options={departementList}
              onChange={handleDepartementSelect}
              className='w-full bg-transparent border focus:ring-0 outline-none text-sm rounded-lg'
              classNames={{
                control: () =>
                  "!rounded-none !rounded-lg !border !border-gray-300 !bg-white !shadow-none !h-full",
                valueContainer: () => "!px-2 !py-1",
                indicatorsContainer: () => "!px-1",
              }}
              styles={{
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
              }}
              components={{ Option: CustomOptionDepartement }}
              menuPortalTarget={document.body}
              filterOption={(option, rawInput) => {
                if (option.value === "create-new-data") {
                  return true;
                }
                return option.label.toLowerCase().includes(rawInput.toLowerCase());
              }}
            />
          </div>
        </div>

        <div className="w-full flex items-center justify-center space-x-3">
          <div className="w-full flex space-x-2">
            <input
              type="checkbox"
              name="isEnablePortalAccess"
              checked={formData.isEnablePortalAccess}
              onChange={handleChange}
            />
            <span className="capitalize">Enable Portal Access</span>
          </div>
        </div>

        <div className="pt-5 border-t w-full flex items-center justify-start space-x-3 pb-10">
          <ButtonReusable title={"save"} action={submitFormBasicDetails} isLoading={loading} />
          {!loading && <ButtonReusable title={"cancel"} action={cancel} isBLue={false} />}
        </div>
      </div>
      <Modal
        isOpen={modalWorkLocations}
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
          setShowModal={setModalWorkLocations} 
          formFor={"worklocations"}
          titleForm={"Work Locations"}
        />
      </Modal>

      <Modal
        isOpen={modalDesignation}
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
          setShowModal={setModalDesignation} 
          submit={handleDesignationSubmit}
          isSingle={true}
          label={"Designation"}
          titleForm={"Designation"}
        />
      </Modal>

      <Modal
        isOpen={modalDepartement}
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
          setShowModal={setModalDepartement} 
          submit={handleDepartementSubmit}
          isSingle={true}
          label={"Departement"}
          titleForm={"Departement"}
        />
      </Modal>
    </>
  );
}
export default BasicDetails;