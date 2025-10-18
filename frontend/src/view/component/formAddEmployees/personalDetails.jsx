import { useEffect, useState } from "react";
import ButtonReusable from "../buttonReusable";
import EmploymentDetails from "./personDetail/employmentDetails";
import ExtendedPersonalForm from "./personDetail/extendedPersonalForm";
import employeeStoreManagements from "../../../store/tdPayroll/employee";
import { toast } from "react-toastify";
import organizationStoreManagements from "../../../store/tdPayroll/setting/organization";
import Modal from "react-modal";
import FormModal from "../formModal";
import configurationStoreManagements from "../../../store/tdPayroll/configuration";

function PersonalDetails({cancel, uuid, isAdding}) {
    const { updateEmployee, fetchEmployeePersonalDetail, dataEmployeePersonalDetail } = employeeStoreManagements();
    const { 
        designationOptions, 
        departementOptions, 
        workLocationOptions,
        employmentTypeOptions,
        fetchOrganizationSetting,
        cityOptions,
    } = organizationStoreManagements();
    const { 
        fetchStateData,
        stateData,
        fetchCityData,
        city,
        phoneNumberData,
        fetchPhoneNumberData
    } = configurationStoreManagements();
    const [modalWorkLocations, setModalWorkLocations] = useState(false);
    const [modalDesignation, setModalDesignation] = useState(false);
    const [modalDepartement, setModalDepartement] = useState(false);
    const [presentCities, setPresentCities] = useState([]);
    const [permanentCities, setPermanentCities] = useState([]);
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
        gender: '',  // TAMBAHAN INI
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
        presentCity: '',  // TAMBAHAN INI
        presentState: '',  // TAMBAHAN INI
        
        // Permanent Address
        permanentAddressLine1: '',
        permanentAddressLine2: '',
        permanentPostcode: '',
        permanentDistrict: '',
        permanentCountry: '',
        permanentCity: '',  // TAMBAHAN INI
        permanentState: '',  // TAMBAHAN INI
        sameAsPresentAddress: false,  // TAMBAHAN INI
        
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
            score: ''  // TAMBAHAN INI
        }],

        // Other fields - DI LUAR ARRAY
        FatherName: '',
        differentlyAbledType: 'None',
        cityId: '',
        stateId: '',
        pinCode: '',

        // Basic Information
        employeeId: '',
        nickName: '',
        firstName: '',
        middleName: '',
        lastName: '',
        emailAddress: '',

        // Work Information
        departementUuid: '',
        roleUuid: '',
        workLocationUuid: '',
        employmentTypeUuid: '',  // UBAH INI dari employmentType
        designationUuid: '',
        employeeStatus: '',
        dateOfJoining: '',
        dateOfExit: '',

        // Identity Information - TAMBAHAN INI
        icNumber: '',
        drivingLicense: '',
        passportNumber: '',

        // Contact Details - TAMBAHAN INI
        workPhone1: '',
        workPhone1PhoneCode: '+673',
        workPhone1FlagIso: '',
        phoneNumber2: '',
        workPhone2PhoneCode: '+673',
        workPhone2FlagIso: '',
        personalMobilePhoneCode: '+673',
        personalMobileFlagIso: '',
    });

    useEffect(() => {
        if(cityOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("city", access_token, false, null, true);
        }
    }, []);

    useEffect(() => {
        const fetchPresentCities = async () => {
            if(formData.presentState) {
                await fetchCityData(formData.presentState);
                setPresentCities(city); // Store in local state
            }
        };
        fetchPresentCities();
    }, [formData.presentState]);

    // TAMBAHAN: useEffect untuk fetch permanent cities
    useEffect(() => {
        const fetchPermanentCities = async () => {
            if(formData.permanentState && !formData.sameAsPresentAddress) {
                await fetchCityData(formData.permanentState);
                setPermanentCities(city); // Store in local state
            }
        };
        fetchPermanentCities();
    }, [formData.permanentState, formData.sameAsPresentAddress]);

     useEffect(() => {
        const fetchInitialData = async () => {
            const access_token = localStorage.getItem("accessToken");
            
            if(stateData?.length === 0) {
                await fetchStateData(102);
            }
            
            // Fetch present cities if stateId exists
            if(dataEmployeePersonalDetail?.stateId) {
                await fetchCityData(dataEmployeePersonalDetail.stateId);
                setPresentCities(city);
            }
        };
        
        if(dataEmployeePersonalDetail && uuid) {
            fetchInitialData();
        }
    }, [dataEmployeePersonalDetail, uuid]);
    
    useEffect(() => {
        const fetchInitialData = async () => {
            const access_token = localStorage.getItem("accessToken");
            
            // Fetch state data if needed
            if(stateData?.length === 0) {
                await fetchStateData(102); // 102 = Indonesia country ID
            }
            
            // Fetch city data if stateId exists
            if(dataEmployeePersonalDetail?.stateId) {
                await fetchCityData(dataEmployeePersonalDetail.stateId);
            }
        };
        
        if(dataEmployeePersonalDetail && uuid) {
            fetchInitialData();
        }
    }, [dataEmployeePersonalDetail, uuid]);

    useEffect(() => {
        if(phoneNumberData?.length === 0) {
            fetchPhoneNumberData();
        }
    }, [phoneNumberData?.length, fetchPhoneNumberData]);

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
                gender: dataEmployeePersonalDetail?.Employee?.gender || '',  // TAMBAHAN INI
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
                
                // Present Address - UPDATE INI
                presentAddressLine1: dataEmployeePersonalDetail?.presentAddressLine1 || '',
                presentAddressLine2: dataEmployeePersonalDetail?.presentAddressLine2 || '',
                presentPostcode: dataEmployeePersonalDetail?.presentPostcode || '',
                presentDistrict: dataEmployeePersonalDetail?.presentDistrict || '',
                presentCountry: dataEmployeePersonalDetail?.presentCountry || '',
                presentCity: dataEmployeePersonalDetail?.cityId || '',  // TAMBAHAN INI
                presentState: dataEmployeePersonalDetail?.stateId || '',  // TAMBAHAN INI
                
                // Permanent Address - UPDATE INI
                permanentAddressLine1: dataEmployeePersonalDetail?.permanentAddressLine1 || '',
                permanentAddressLine2: dataEmployeePersonalDetail?.permanentAddressLine2 || '',
                permanentPostcode: dataEmployeePersonalDetail?.permanentPostcode || '',
                permanentDistrict: dataEmployeePersonalDetail?.permanentDistrict || '',
                permanentCountry: dataEmployeePersonalDetail?.permanentCountry || '',
                permanentCity: '',  // Belum ada di API response
                permanentState: '',  // Belum ada di API response
                sameAsPresentAddress: false,

                // Other fields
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
                        : '',
                    score: edu.score || ''
                })) || [{
                    instituteName: '',
                    degreeDiploma: '',
                    specialization: '',
                    dateOfCompletion: '',
                    score: ''
                }],

                // Basic Information
                employeeId: dataEmployeePersonalDetail?.Employee?.employeeId || '',
                nickName: dataEmployeePersonalDetail?.nickname || '',
                firstName: dataEmployeePersonalDetail?.Employee?.firstName || '',
                middleName: dataEmployeePersonalDetail?.Employee?.middleName || '',
                lastName: dataEmployeePersonalDetail?.Employee?.lastName || '',
                emailAddress: dataEmployeePersonalDetail?.Employee?.email || '',

                // Work Information
                departementUuid: dataEmployeePersonalDetail?.Employee?.departementUuid || '',
                roleUuid: dataEmployeePersonalDetail?.Employee?.roleUuid || '',
                workLocationUuid: dataEmployeePersonalDetail?.Employee?.workLocationUuid || '',
                employmentTypeUuid: dataEmployeePersonalDetail?.EmploymentType?.uuid || '',  // UBAH INI dari employmentType
                designationUuid: dataEmployeePersonalDetail?.Employee?.designationUuid || '',
                dateOfJoining: dataEmployeePersonalDetail?.Employee?.joinDate
                    ? new Date(dataEmployeePersonalDetail?.Employee?.joinDate).toISOString().split('T')[0] 
                    : '',

                // Contact Details
                workPhone1: dataEmployeePersonalDetail?.Employee?.phoneNumber ||'',
                workPhone1PhoneCode: '+673',
                workPhone1FlagIso: '',
                phoneNumber2: dataEmployeePersonalDetail?.Employee?.phoneNumber2 || '',
                workPhone2PhoneCode: '+673',
                workPhone2FlagIso: '',
                personalMobilePhoneCode: '+673',
                personalMobileFlagIso: '',

                // Identity
                icNumber: dataEmployeePersonalDetail?.icNumber || '',
                drivingLicense: dataEmployeePersonalDetail?.drivingLicense || '',
                passportNumber: dataEmployeePersonalDetail?.passportNumber || '',
            });
        } else {
            const access_token = localStorage.getItem("accessToken");
            fetchEmployeePersonalDetail(access_token, uuid);
        }
    }, [uuid, dataEmployeePersonalDetail]);
    
    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        
        if(designationOptions?.length === 0) {
            fetchOrganizationSetting("designation", access_token);
        }
        
        if(departementOptions?.length === 0) {
            fetchOrganizationSetting("departement", access_token);
        }
        
        if(workLocationOptions?.length === 0) {
            fetchOrganizationSetting("work-location", access_token);
        }

        if(employmentTypeOptions?.length === 0) {
            fetchOrganizationSetting("employee-type", access_token, false, null, true);
        }
    }, []);

    // Handler untuk select changes
    const handleWorkLocationSelect = (selectedOption) => {
        if(selectedOption.value === "create-new-data"){
        setModalWorkLocations(true);
        } else {
        setFormData(prev => ({
            ...prev,
            workLocationUuid: selectedOption.value,
        }));
        }
    };

    const handleDepartementSelect = (selectedOption) => {
        if(selectedOption.value === "create-new-data"){
        setModalDepartement(true);
        } else {
        setFormData(prev => ({
            ...prev,
            departementUuid: selectedOption.value,
        }));
        }
    };

    const handleDesignationSelect = (selectedOption) => {
        if(selectedOption.value === "create-new-data"){
        setModalDesignation(true);
        } else {
        setFormData(prev => ({
            ...prev,
            designationUuid: selectedOption.value,
        }));
        }
    };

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
        <div className="bg-gray-50 p-4 space-y-10 rounded-lg">
            {/* <EmploymentDetails setFormData={setFormData} formData={formData} isAdding={isAdding} /> */}
            {/* disabled for now */}
            <ExtendedPersonalForm 
                setFormData={setFormData} 
                formData={formData}
                departementOptions={departementOptions}
                workLocationOptions={workLocationOptions}
                designationOptions={designationOptions}
                employmentTypeOptions={employmentTypeOptions}
                phoneNumberData={phoneNumberData}
                stateData={stateData}
                presentCities={presentCities}  // UBAH INI
                permanentCities={permanentCities}  // UBAH INI
                setPresentCities={setPresentCities}  // TAMBAHAN
                setPermanentCities={setPermanentCities}  // TAMBAHAN
                fetchCityData={fetchCityData}
                handleDepartementSelect={handleDepartementSelect}
                handleWorkLocationSelect={handleWorkLocationSelect}
                handleDesignationSelect={handleDesignationSelect}
                setModalDepartement={setModalDepartement}
                setModalWorkLocations={setModalWorkLocations}
                setModalDesignation={setModalDesignation}
                cityOptions={cityOptions}
            />
            {/* Submit Buttons */}
            <div className="py-5 border-t w-full flex items-center justify-start space-x-3">
                <ButtonReusable title={"Save"} action={handleSubmit} />
                <ButtonReusable title={"cancel"} action={handleCancel} isBLue={false} />
            </div>

            {/* Modal Work Location */}
            <Modal
                isOpen={modalWorkLocations}
                contentLabel="Work Location Modal"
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
                }}
            >
            <FormModal
                setShowModal={setModalWorkLocations} 
                formFor={"worklocations"}
                titleForm={"Work Locations"}
            />
            </Modal>

            {/* Modal Designation */}
            <Modal
                isOpen={modalDesignation}
                contentLabel="Designation Modal"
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
                }}
            >
            <FormModal
                setShowModal={setModalDesignation} 
                isSingle={true}
                label={"Designation"}
                titleForm={"Designation"}
            />
            </Modal>

            {/* Modal Department */}
            <Modal
                isOpen={modalDepartement}
                contentLabel="Department Modal"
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
                }}
            >
            <FormModal
                setShowModal={setModalDepartement} 
                titleForm={"Departement"}
                formFor={"departement"}
            />
            </Modal>
        </div>
    );
}

export default PersonalDetails;