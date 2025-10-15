import { useEffect, useState } from "react";
import ButtonReusable from "../buttonReusable";
import EmploymentDetails from "./personDetail/employmentDetails";
import ExtendedPersonalForm from "./personDetail/extendedPersonalForm";
import employeeStoreManagements from "../../../store/tdPayroll/employee";
import { toast } from "react-toastify";

function PersonalDetails({cancel, uuid, isAdding}) {
    const { updateEmployee, fetchEmployeePersonalDetail, dataEmployeePersonalDetail } = employeeStoreManagements();
    const [formData, setFormData] = useState({
        nickname: '',
        probationEndDate: '',
        statutoryComponents: {
            spk: false,
        },
        employmentTypeUuid: '',
        citizenshipCategory: 'Local',
        workPermitPassDetails: '',
        employeeStatus: 'Active',
        dateOfExit: '',
        systemRole: 'Employee Self Service',
        idType: 'IC',
        idNumber: '',
        workPermitExpiry: '',
        tapNo: '',
        scpNo: '',
        spkNo: '',
        bankAccountHolder: '',
        bankName: '',
        bankBranch: '',
        accountNumber: '',

        // Personal Info
        dateOfBirth: '',
        age: '',
        maritalStatus: 'Single',
        residentialStatus: 'Resident',
        aboutMe: '',
        bloodGroup: '',
        personalMobile: '',
        personalEmail: '',
        
        // Emergency Contact
        emergencyContactName: '',
        emergencyContactRelationship: '',
        emergencyContactMobile: '',
        emergencyContactAddress: '',
        
        // Present Address
        presentAddressLine1: '',
        presentAddressLine2: '',
        presentPostcode: '',
        presentDistrict: '',
        presentCountry: '',
        
        // Permanent Address
        permanentAddressLine1: '',
        permanentAddressLine2: '',
        permanentPostcode: '',
        permanentDistrict: '',
        permanentCountry: '',
        
        // Work Experience (Array)
        workExperiences: [{
        companyName: '',
        jobTitle: '',
        fromDate: '',
        toDate: '',
        jobDescription: '',
        relevant: 'Select'
        }],
        
        // Education Details (Array)
        educationDetails: [{
        instituteName: '',
        degreeDiploma: '',
        specialization: '',
        dateOfCompletion: '',
        FatherName: '',
        differentlyAbledType: 'None',
        cityId: '',
        stateId: '',
        pinCode: '',
        }],
    });

    useEffect(() => {
        if(dataEmployeePersonalDetail && uuid) {
            setFormData({
                nickname: dataEmployeePersonalDetail?.nickname,
                probationEndDate: dataEmployeePersonalDetail?.probationEndDate
                    ? new Date(dataEmployeePersonalDetail?.probationEndDate).toISOString().split('T')[0] 
                    : '',
                statutoryComponents: {
                    spk: dataEmployeePersonalDetail?.spk,
                },
                employmentTypeUuid: dataEmployeePersonalDetail?.EmploymentType?.uuid,
                citizenshipCategory: dataEmployeePersonalDetail?.citizenshipCategory,
                workPermitPassDetails: dataEmployeePersonalDetail?.workPermitPassDetails,
                employeeStatus: dataEmployeePersonalDetail?.employeeStatus,
                dateOfExit: dataEmployeePersonalDetail?.dateOfExit
                    ? new Date(dataEmployeePersonalDetail?.dateOfExit).toISOString().split('T')[0] 
                    : '',
                systemRole: dataEmployeePersonalDetail?.systemRole,
                idType: dataEmployeePersonalDetail?.idType,
                idNumber: dataEmployeePersonalDetail?.idNumber,
                workPermitExpiry: dataEmployeePersonalDetail?.workPermitExpiry
                    ? new Date(dataEmployeePersonalDetail?.workPermitExpiry).toISOString().split('T')[0] 
                    : '',
                tapNo: dataEmployeePersonalDetail?.tapNo,
                scpNo: dataEmployeePersonalDetail?.scpNo,
                spkNo: dataEmployeePersonalDetail?.spkNo,
                bankAccountHolder: dataEmployeePersonalDetail?.bankAccountHolder,
                bankName: dataEmployeePersonalDetail?.bankName,
                bankBranch: dataEmployeePersonalDetail?.bankBranch,
                accountNumber: dataEmployeePersonalDetail?.accountNumber,

                // Personal Info
                dateOfBirth: dataEmployeePersonalDetail?.dateOfBirth
                    ? new Date(dataEmployeePersonalDetail?.dateOfBirth).toISOString().split('T')[0] 
                    : '',
                age: dataEmployeePersonalDetail?.age,
                maritalStatus: dataEmployeePersonalDetail?.maritalStatus,
                residentialStatus: dataEmployeePersonalDetail?.residentialStatus,
                aboutMe: dataEmployeePersonalDetail?.aboutMe,
                bloodGroup: dataEmployeePersonalDetail?.bloodGroup,
                personalMobile: dataEmployeePersonalDetail?.personalMobile,
                personalEmail: dataEmployeePersonalDetail?.personalEmail,
                
                // Emergency Contact
                emergencyContactName: dataEmployeePersonalDetail?.emergencyContactName,
                emergencyContactRelationship: dataEmployeePersonalDetail?.emergencyContactRelationship,
                emergencyContactMobile: dataEmployeePersonalDetail?.emergencyContactMobile,
                emergencyContactAddress: dataEmployeePersonalDetail?.emergencyContactAddress,
                
                // Present Address
                presentAddressLine1: dataEmployeePersonalDetail?.presentAddressLine1,
                presentAddressLine2: dataEmployeePersonalDetail?.presentAddressLine2,
                presentPostcode: dataEmployeePersonalDetail?.presentPostcode,
                presentDistrict: dataEmployeePersonalDetail?.presentDistrict,
                presentCountry: dataEmployeePersonalDetail?.presentCountry,
                
                // Permanent Address
                permanentAddressLine1: dataEmployeePersonalDetail?.permanentAddressLine1,
                permanentAddressLine2: dataEmployeePersonalDetail?.permanentAddressLine2,
                permanentPostcode: dataEmployeePersonalDetail?.permanentPostcode,
                permanentDistrict: dataEmployeePersonalDetail?.permanentDistrict,
                permanentCountry: dataEmployeePersonalDetail?.permanentCountry,

                // Fix: Move these fields outside of educationDetails array
                differentlyAbledType: dataEmployeePersonalDetail?.differentlyAbledType || 'None',
                FatherName: dataEmployeePersonalDetail?.FatherName || '',
                pinCode: dataEmployeePersonalDetail?.pinCode || '',
                cityId: dataEmployeePersonalDetail?.cityId || "",
                stateId: dataEmployeePersonalDetail?.stateId || "",
                
                // Work Experience (Array)
                workExperiences: dataEmployeePersonalDetail?.WorkExperiences?.map(exp => ({
                    companyName: exp.companyName || '',
                    jobTitle: exp.jobTitle || '',
                    fromDate: exp.fromDate 
                    ? new Date(exp.fromDate).toISOString().split('T')[0] 
                    : '',
                    toDate: exp.toDate 
                    ? new Date(exp.toDate).toISOString().split('T')[0] 
                    : '',
                    jobDescription: exp.jobDescription || '',
                    relevant: exp.isRelevant ? 'Yes' : 'No'
                })) || [{
                    companyName: '',
                    jobTitle: '',
                    fromDate: '',
                    toDate: '',
                    jobDescription: '',
                    relevant: 'Select'
                }],
                
                // Education Details (Array)
                educationDetails: dataEmployeePersonalDetail?.EducationDetails?.map(edu => ({
                    instituteName: edu.instituteName || '',
                    degreeDiploma: edu.degreeDiploma || '',
                    specialization: edu.specialization || '',
                    dateOfCompletion: edu.dateOfCompletion
                    ? new Date(edu.dateOfCompletion).toISOString().split('T')[0] 
                    : ''
                })) || [{
                    instituteName: '',
                    degreeDiploma: '',
                    specialization: '',
                    dateOfCompletion: ''
                }]
            })
        }else{
            const access_token = localStorage.getItem("accessToken");
            fetchEmployeePersonalDetail(access_token, uuid);
        }
    }, [uuid, dataEmployeePersonalDetail]);
    
    const handleSubmit = async () => {
        const access_token = localStorage.getItem("accessToken");
        const response = await updateEmployee(formData, access_token, uuid);
        if(response){
            await fetchEmployeePersonalDetail(access_token, uuid);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
        }
    };

    const handleCancel = () => {
        cancel();
    };
    return (
        <>
            <EmploymentDetails setFormData={setFormData} formData={formData} isAdding={isAdding} />
            {/* disabled for now */}
            {/* <ExtendedPersonalForm setFormData={setFormData} formData={formData} /> */}
            {/* Submit Buttons */}
            <div className="px-20 pb-10 py-5 border-t w-full flex items-center justify-start space-x-3">
                <ButtonReusable title={"Save and Continue"} action={handleSubmit} />
                <ButtonReusable title={"cancel"} action={handleCancel} isBLue={false} />
            </div>
        </>
    );
}

export default PersonalDetails;