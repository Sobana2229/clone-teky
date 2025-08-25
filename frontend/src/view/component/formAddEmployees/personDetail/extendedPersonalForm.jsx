function ExtendedPersonalForm({setFormData, formData}) {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Auto-calculate age when date of birth changes
    if (name === 'dateOfBirth' && value) {
      const today = new Date();
      const birthDate = new Date(value);
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      
      setFormData(prev => ({
        ...prev,
        age: age.toString()
      }));
    }
  };

  const handleWorkExperienceChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      workExperiences: prev.workExperiences.map((exp, i) => 
        i === index ? { ...exp, [field]: value } : exp
      )
    }));
  };

  const handleEducationChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      educationDetails: prev.educationDetails.map((edu, i) => 
        i === index ? { ...edu, [field]: value } : edu
      )
    }));
  };

  const addWorkExperience = () => {
    setFormData(prev => ({
      ...prev,
      workExperiences: [
        ...prev.workExperiences,
        {
          companyName: '',
          jobTitle: '',
          fromDate: '',
          toDate: '',
          jobDescription: '',
          relevant: 'Select'
        }
      ]
    }));
  };

  const addEducationDetail = () => {
    setFormData(prev => ({
      ...prev,
      educationDetails: [
        ...prev.educationDetails,
        {
          instituteName: '',
          degreeDiploma: '',
          specialization: '',
          dateOfCompletion: ''
        }
      ]
    }));
  };

  const removeWorkExperience = (index) => {
    if (formData.workExperiences.length > 1) {
      setFormData(prev => ({
        ...prev,
        workExperiences: prev.workExperiences.filter((_, i) => i !== index)
      }));
    }
  };

  const removeEducationDetail = (index) => {
    if (formData.educationDetails.length > 1) {
      setFormData(prev => ({
        ...prev,
        educationDetails: prev.educationDetails.filter((_, i) => i !== index)
      }));
    }
  };

  return (
    <>
      <div className="w-[90%] h-fit flex flex-col items-center justify-center py-10 space-y-8">
        
        {/* Personal Information Section */}
        <div className="w-full">
          <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
          
          {/* Row 1 - Date of Birth, Age, Marital Status, Residential Status */}
          <div className="w-full grid grid-cols-4 gap-4 mb-6">
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="dateOfBirth">Date of Birth <span className="text-blue-500">*</span></label>
              <input 
                id="dateOfBirth"
                name="dateOfBirth"
                type="date" 
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="age">Age (Auto)</label>
              <input 
                id="age"
                name="age"
                type="number" 
                value={formData.age}
                readOnly
                className="w-full px-2 py-2 bg-gray-100 focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="maritalStatus">Marital Status</label>
              <select 
                id="maritalStatus"
                name="maritalStatus"
                value={formData.maritalStatus}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              >
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
              </select>
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="residentialStatus">Residential Status</label>
              <select 
                id="residentialStatus"
                name="residentialStatus"
                value={formData.residentialStatus}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              >
                <option value="Resident">Resident</option>
                <option value="Non-Resident">Non-Resident</option>
              </select>
            </div>
          </div>

          {/* About Me - Full width */}
          <div className="w-full mb-6">
            <label htmlFor="aboutMe">About Me</label>
            <textarea 
              id="aboutMe"
              name="aboutMe"
              value={formData.aboutMe}
              onChange={handleInputChange}
              rows="4"
              className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2 resize-none" 
            />
          </div>

          {/* Row 2 - Blood Group, Personal Mobile, Personal Email */}
          <div className="w-full grid grid-cols-4 gap-4 mb-6">
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="bloodGroup">Blood Group</label>
              <input 
                id="bloodGroup"
                name="bloodGroup"
                type="text" 
                value={formData.bloodGroup}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="personalMobile">Personal Mobile</label>
              <input 
                id="personalMobile"
                name="personalMobile"
                type="tel" 
                value={formData.personalMobile}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="personalEmail">Personal Email</label>
              <input 
                id="personalEmail"
                name="personalEmail"
                type="email" 
                value={formData.personalEmail}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div></div>
          </div>
        </div>

        {/* Emergency Contact Section */}
        <div className="w-full">
          <h3 className="text-lg font-semibold mb-4">Emergency Contact</h3>
          <div className="w-full grid grid-cols-4 gap-4 mb-6">
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="emergencyContactName">Name</label>
              <input 
                id="emergencyContactName"
                name="emergencyContactName"
                type="text" 
                value={formData.emergencyContactName}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="emergencyContactRelationship">Relationship</label>
              <input 
                id="emergencyContactRelationship"
                name="emergencyContactRelationship"
                type="text" 
                value={formData.emergencyContactRelationship}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="emergencyContactMobile">Mobile</label>
              <input 
                id="emergencyContactMobile"
                name="emergencyContactMobile"
                type="tel" 
                value={formData.emergencyContactMobile}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="emergencyContactAddress">Address</label>
              <input 
                id="emergencyContactAddress"
                name="emergencyContactAddress"
                type="text" 
                value={formData.emergencyContactAddress}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
          </div>
        </div>

        {/* Present Address Section */}
        <div className="w-full">
          <h3 className="text-lg font-semibold mb-4">Present Address</h3>
          <div className="w-full grid grid-cols-2 gap-4 mb-4">
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="presentAddressLine1">Address Line 1</label>
              <input 
                id="presentAddressLine1"
                name="presentAddressLine1"
                type="text" 
                value={formData.presentAddressLine1}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="presentAddressLine2">Address Line 2</label>
              <input 
                id="presentAddressLine2"
                name="presentAddressLine2"
                type="text" 
                value={formData.presentAddressLine2}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
          </div>
          <div className="w-full grid grid-cols-3 gap-4 mb-6">
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="presentPostcode">Postcode</label>
              <input 
                id="presentPostcode"
                name="presentPostcode"
                type="text" 
                value={formData.presentPostcode}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="presentDistrict">District</label>
              <input 
                id="presentDistrict"
                name="presentDistrict"
                type="text" 
                value={formData.presentDistrict}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="presentCountry">Country</label>
              <input 
                id="presentCountry"
                name="presentCountry"
                type="text" 
                value={formData.presentCountry}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
          </div>
        </div>

        {/* Permanent Address Section */}
        <div className="w-full">
          <h3 className="text-lg font-semibold mb-4">Permanent Address</h3>
          <div className="w-full grid grid-cols-2 gap-4 mb-4">
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="permanentAddressLine1">Address Line 1</label>
              <input 
                id="permanentAddressLine1"
                name="permanentAddressLine1"
                type="text" 
                value={formData.permanentAddressLine1}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="permanentAddressLine2">Address Line 2</label>
              <input 
                id="permanentAddressLine2"
                name="permanentAddressLine2"
                type="text" 
                value={formData.permanentAddressLine2}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
          </div>
          <div className="w-full grid grid-cols-3 gap-4 mb-6">
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="permanentPostcode">Postcode</label>
              <input 
                id="permanentPostcode"
                name="permanentPostcode"
                type="text" 
                value={formData.permanentPostcode}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="permanentDistrict">District</label>
              <input 
                id="permanentDistrict"
                name="permanentDistrict"
                type="text" 
                value={formData.permanentDistrict}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
            <div className="flex flex-col items-start justify-center">
              <label htmlFor="permanentCountry">Country</label>
              <input 
                id="permanentCountry"
                name="permanentCountry"
                type="text" 
                value={formData.permanentCountry}
                onChange={handleInputChange}
                className="w-full px-2 py-2 bg-transparent focus:ring-0 outline-none text-sm rounded-md border-2" 
              />
            </div>
          </div>
        </div>

        {/* Work Experience Section */}
        <div className="w-full">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Work experience</h3>
            <button 
              onClick={addWorkExperience}
              className="text-blue-500 hover:text-blue-700 font-medium text-sm"
            >
              Add Row
            </button>
          </div>
          
          <div className="bg-gray-100 rounded-lg p-4">
            {/* Header Row */}
            <div className="grid grid-cols-12 gap-2 mb-4 text-sm font-medium text-gray-700">
              <div className="col-span-2">Company name</div>
              <div className="col-span-2">Job Title</div>
              <div className="col-span-2">From Date</div>
              <div className="col-span-2">To Date</div>
              <div className="col-span-3">Job Description</div>
              <div className="col-span-1">Relevant</div>
            </div>

            {/* Data Rows */}
            {formData.workExperiences.map((experience, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 mb-4 relative">
                <div className="col-span-2">
                  <input 
                    type="text" 
                    value={experience.companyName}
                    onChange={(e) => handleWorkExperienceChange(index, 'companyName', e.target.value)}
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2" 
                  />
                </div>
                <div className="col-span-2">
                  <input 
                    type="text" 
                    value={experience.jobTitle}
                    onChange={(e) => handleWorkExperienceChange(index, 'jobTitle', e.target.value)}
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2" 
                  />
                </div>
                <div className="col-span-2">
                  <input 
                    type="date" 
                    value={experience.fromDate}
                    onChange={(e) => handleWorkExperienceChange(index, 'fromDate', e.target.value)}
                    placeholder="dd-MMM-yyyy"
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2" 
                  />
                </div>
                <div className="col-span-2">
                  <input 
                    type="date" 
                    value={experience.toDate}
                    onChange={(e) => handleWorkExperienceChange(index, 'toDate', e.target.value)}
                    placeholder="dd-MMM-yyyy"
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2" 
                  />
                </div>
                <div className="col-span-3">
                  <textarea 
                    value={experience.jobDescription}
                    onChange={(e) => handleWorkExperienceChange(index, 'jobDescription', e.target.value)}
                    rows="2"
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2 resize-none" 
                  />
                </div>
                <div className="col-span-1 relative">
                  <select 
                    value={experience.relevant}
                    onChange={(e) => handleWorkExperienceChange(index, 'relevant', e.target.value)}
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2" 
                  >
                    <option value="Select">Select</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                  {formData.workExperiences.length > 1 && (
                    <button
                      onClick={() => removeWorkExperience(index)}
                      className="absolute top-2 -right-10 w-5 h-5 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 flex items-center justify-center"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Education Details Section */}
        <div className="w-full">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Education Details</h3>
            <button 
              onClick={addEducationDetail}
              className="text-blue-500 hover:text-blue-700 font-medium text-sm"
            >
              Add Row
            </button>
          </div>
          
          <div className="bg-gray-100 rounded-lg p-4">
            {/* Header Row */}
            <div className="grid grid-cols-12 gap-2 mb-4 text-sm font-medium text-gray-700">
              <div className="col-span-3">Institute Name</div>
              <div className="col-span-3">Degree/Diploma</div>
              <div className="col-span-3">Specialization</div>
              <div className="col-span-3">Date of Completion</div>
            </div>

            {/* Data Rows */}
            {formData.educationDetails.map((education, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 mb-4 relative">
                <div className="col-span-3">
                  <input 
                    type="text" 
                    value={education.instituteName}
                    onChange={(e) => handleEducationChange(index, 'instituteName', e.target.value)}
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2" 
                  />
                </div>
                <div className="col-span-3">
                  <input 
                    type="text" 
                    value={education.degreeDiploma}
                    onChange={(e) => handleEducationChange(index, 'degreeDiploma', e.target.value)}
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2" 
                  />
                </div>
                <div className="col-span-3">
                  <input 
                    type="text" 
                    value={education.specialization}
                    onChange={(e) => handleEducationChange(index, 'specialization', e.target.value)}
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2" 
                  />
                </div>
                <div className="col-span-3 relative">
                  <input 
                    type="date" 
                    value={education.dateOfCompletion}
                    onChange={(e) => handleEducationChange(index, 'dateOfCompletion', e.target.value)}
                    className="w-full px-2 py-2 bg-white focus:ring-0 outline-none text-sm rounded-md border-2" 
                  />
                  {formData.educationDetails.length > 1 && (
                    <button
                      onClick={() => removeEducationDetail(index)}
                      className="absolute top-2 -right-10 w-5 h-5 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 flex items-center justify-center"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default ExtendedPersonalForm;