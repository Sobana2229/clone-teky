import { useEffect } from "react";
import organizationStoreManagements from "../../../../store/tdPayroll/setting/organization";

function EmploymentDetails({setFormData, formData}) {
  const { 
    fetchOrganizationSetting, 
    employmentTypeOptions,
  } = organizationStoreManagements();

  useEffect(() => {
    if(employmentTypeOptions?.length === 0) {
      const access_token = localStorage.getItem("accessToken");
      fetchOrganizationSetting("employee-type", access_token, false, null, true);
    }
  }, []);
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      if (name === 'spk') {
        setFormData(prev => ({
          ...prev,
          statutoryComponents: {
            ...prev.statutoryComponents,
            [name]: checked
          }
        }));
      }
    } else {
      if (name === 'citizenshipCategory' && value === 'Foreign') {
        setFormData(prev => ({
          ...prev,
          [name]: value,
          statutoryComponents: {
            ...prev.statutoryComponents,
            spk: false
          },
          spkNo: ""
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
    }
  };
  
  const isForeign = formData.citizenshipCategory === 'Foreign';

  return (
    <>
      <div className="w-[90%] h-fit flex flex-col items-center justify-center pt-10 space-y-6">
        {/* Row 1 */}
        <div className="w-full grid grid-cols-4 gap-4">
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="nickname">Nickname</label>
            <input 
              id="nickname"
              name="nickname"
              type="text" 
              value={formData.nickname}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="probationEndDate">Probation End Date</label>
            <input 
              id="probationEndDate"
              name="probationEndDate"
              type="date" 
              value={formData.probationEndDate}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
          <div className="flex flex-col items-start justify-center">
            <label>Statutory Components</label>
            <span className="text-xs">Enable the necessary benefits and tax applicable for this employee.</span>
            <div className="flex items-center space-x-4 mt-2">
              <label className="flex items-center">
                <input 
                  name="spk"
                  type="checkbox" 
                  checked={formData.statutoryComponents.spk}
                  onChange={handleInputChange}
                  disabled={isForeign}
                  className={`mr-2 ${isForeign ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
                SPK
              </label>
            </div>
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="employmentTypeUuid">Employment Type <span className="text-blue-500">*</span></label>
            <select 
              id="employmentTypeUuid"
              name="employmentTypeUuid"
              value={formData.employmentTypeUuid}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            >
              {employmentTypeOptions?.map((el, idx) => (
                <option value={el.value} key={el.value}>{el.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2 */}
        <div className="w-full grid grid-cols-4 gap-4">
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="citizenshipCategory">Citizenship Category <span className="text-blue-500">*</span></label>
            <select 
              id="citizenshipCategory"
              name="citizenshipCategory"
              value={formData.citizenshipCategory}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            >
              <option value="Local">Local</option>
              <option value="Permanent Resident">Permanent Resident</option>
              <option value="Foreign">Foreign</option>
            </select>
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="workPermitPassDetails">Work Permit / Pass Details</label>
            <input 
              id="workPermitPassDetails"
              name="workPermitPassDetails"
              type="text" 
              value={formData.workPermitPassDetails}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="employeeStatus">Employee Status</label>
            <select 
              id="employeeStatus"
              name="employeeStatus"
              value={formData.employeeStatus}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="dateOfExit">Date of Exit</label>
            <input 
              id="dateOfExit"
              name="dateOfExit"
              type="date" 
              value={formData.dateOfExit}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
        </div>

        {/* Row 3 */}
        <div className="w-full grid grid-cols-4 gap-4">
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="systemRole">System Role</label>
            <select 
              id="systemRole"
              name="systemRole"
              value={formData.systemRole}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            >
              <option value="Employee Self Service">Employee Self Service</option>
              <option value="Manager">Manager</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="idType">ID Type</label>
            <select 
              id="idType"
              name="idType"
              value={formData.idType}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            >
              <option value="IC">IC</option>
              <option value="Passport">Passport</option>
            </select>
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="idNumber">ID Number</label>
            <input 
              id="idNumber"
              name="idNumber"
              type="text" 
              value={formData.idNumber}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="workPermitExpiry">Work Permit Expiry</label>
            <input 
              id="workPermitExpiry"
              name="workPermitExpiry"
              type="date" 
              value={formData.workPermitExpiry}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
        </div>

        {/* Row 4 */}
        <div className="w-full grid grid-cols-4 gap-4">
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="tapNo">TAP No <span className="text-blue-500">*</span></label>
            <input 
              id="tapNo"
              name="tapNo"
              type="text" 
              value={formData.tapNo}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="scpNo">SCP No</label>
            <input 
              id="scpNo"
              name="scpNo"
              type="text" 
              value={formData.scpNo}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="spkNo">SPK No</label>
            <input 
              id="spkNo"
              name="spkNo"
              type="text" 
              value={formData.spkNo}
              onChange={handleInputChange}
              disabled={isForeign}
              className={`w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2 ${isForeign ? 'opacity-50 cursor-not-allowed bg-gray-100' : ''}`}
            />
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="bankAccountHolder">Bank Account Holder</label>
            <input 
              id="bankAccountHolder"
              name="bankAccountHolder"
              type="text" 
              value={formData.bankAccountHolder}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
          
        </div>

        {/* Row 5 */}
        <div className="w-full grid grid-cols-4 gap-4">
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="bankName">Bank Name</label>
            <input 
              id="bankName"
              name="bankName"
              type="text" 
              value={formData.bankName}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="bankBranch">Bank Branch</label>
            <input 
              id="bankBranch"
              name="bankBranch"
              type="text" 
              value={formData.bankBranch}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
          <div className="flex flex-col items-start justify-center">
            <label htmlFor="accountNumber">Account Number</label>
            <input 
              id="accountNumber"
              name="accountNumber"
              type="text" 
              value={formData.accountNumber}
              onChange={handleInputChange}
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default EmploymentDetails;