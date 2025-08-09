import { employeeGender } from "../../../../data/dummy";
import ButtonReusable from "../buttonReusable";

function BasicDetails({ formData, setFormData, submit, cancel }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  return (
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
            name="dateOfJoining"
            className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
            value={formData.dateOfJoining}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="w-full flex items-center justify-center space-x-3">
        <div className="w-1/2 flex flex-col items-start justify-center">
          <label htmlFor="">Work Email<span className="text-red-500">*</span></label>
          <input
            type="email"
            name="workEmail"
            placeholder="work email"
            className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
            value={formData.workEmail}
            onChange={handleChange}
          />
        </div>
        <div className="w-1/2 flex flex-col items-start justify-center">
          <label htmlFor="">Mobile Number<span className="text-red-500">*</span></label>
          <input
            type="text"
            name="mobileNumber"
            placeholder="mobile number"
            className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
            value={formData.mobileNumber}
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
          <input
            type="text"
            name="workLocation"
            placeholder="work location"
            className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
            value={formData.workLocation}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="w-full flex items-center justify-center space-x-3">
        <div className="w-1/2 flex flex-col items-start justify-center">
          <label htmlFor="">Designation<span className="text-red-500">*</span></label>
          <input
            type="text"
            name="designation"
            placeholder="designation"
            className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
            value={formData.designation}
            onChange={handleChange}
          />
        </div>
        <div className="w-1/2 flex flex-col items-start justify-center">
          <label htmlFor="">Department<span className="text-red-500">*</span></label>
          <input
            type="text"
            name="department"
            placeholder="department"
            className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2"
            value={formData.department}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="w-full flex items-center justify-center space-x-3">
        <div className="w-full flex space-x-2">
          <input
            type="checkbox"
            name="enablePortalAccess"
            checked={formData.enablePortalAccess}
            onChange={handleChange}
          />
          <span className="capitalize">Enable Portal Access</span>
        </div>
      </div>

      <div className="pt-5 border-t w-full flex items-center justify-start space-x-3 pb-10">
        <ButtonReusable title={"save"} action={submit} />
        <ButtonReusable title={"cancel"} action={cancel} isBLue={false} />
      </div>
    </div>
  );
}
export default BasicDetails;