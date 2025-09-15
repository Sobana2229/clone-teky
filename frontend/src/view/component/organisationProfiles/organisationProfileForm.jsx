import { useEffect, useState } from "react";
import { accountTypeBankDetails, dummyLoops, OrganisationDateFormat, tabOrganisationProfiles } from "../../../../data/dummy";
import { ArrowClockwise, ArrowRight, CaretDownIcon, EnvelopeSimple, Info, MapPin, Star, UploadSimple } from "@phosphor-icons/react";
import { useLocation } from "react-router-dom";
import { toast } from "react-toastify";
const baseUrl = import.meta.env.VITE_BASEURL;
import dayjs from "dayjs";
import Modal from "react-modal";
import Select, { components } from "react-select";
import organizationStoreManagements from "../../../store/tdPayroll/setting/organization";
import HeaderReusable from "../setting/headerReusable";
import CardSetting from "../setting/cardSetting";
import { flagImage, formatNicknameFromEmail } from "../../../../helper/globalHelper";
import configurationStoreManagements from "../../../store/tdPayroll/configuration";
import authStoreManagements from "../../../store/tdPayroll/auth";
import LoadingIcon from "../loadingIcon";
import taxStoreManagements from "../../../store/tdPayroll/setting/tax";
import CustomOption from "../customOption";
import FormModal from "../formModal";
import ButtonReusable from "../buttonReusable";
import ReuseableInput from "../reuseableInput";

function OrganisationProfileForm({setShowFormOrganizationProfiles, showFormOrganizationProfiles}) {
    const { loading, fetchoOganizationDetail, organizationDetail, updateOganizationDetail, createOrganizationSetting, natureOfBusinessOptions, fetchOrganizationSetting, bankNameOptions, designationOptions } = organizationStoreManagements();
    const { fetchTax, taxCompanyData } = taxStoreManagements();
    const { user } = authStoreManagements();
    const { 
        fetchStateData,
        stateData,
        fetchCityData,
        fetchIndustryData,
        industry,
        city,
        phoneNumberData, 
        fetchPhoneNumberData
    } = configurationStoreManagements();
    const {pathname} = useLocation();
    const [formData, setFormData] = useState({
        name: "",
        businessLocation: "",
        industry: "",
        dateFormat: "",
        fieldSeparator: "",
        addressLine1: "",
        addressLine2: "",
        state: "",
        city: "",
        pincode: "",
        logo: null,
        contactMailId: "",
        bankAccountName: "",
        bankAccountNumber: "",
        website: "",
        foreignWorkers: 0,
        localWorkers: 0,
        companyEmail: "",
        companyPhone: "",
        phoneCode: '',
        flagIso: "",
        dateFormat: "",
        workLocationName: "",
        addressDetail: "",
        branchName: "",
        accountType: "",
        currency: "",
        phoneCodeContactPerson: "",
        designationUuid: "",
        workEmailContactPerson: "",
        firstName: "",
        lastName: "",
        phoneContactPerson: "",
    });
    const [logoPreview, setLogoPreview] = useState(null);
    const [separatorOptions] = useState([
        { value: "-", label: "-", format: "DD-MM-YYYY" },
        { value: ".", label: ".", format: "DD.MM.YYYY" },
        { value: "/", label: "/", format: "DD/MM/YYYY" }
    ]);
    const [existingLogo, setExistingLogo] = useState(null);
    const [modalNatureOfBusiness, setModalNatureOfBusiness] = useState(false);
    const [modalBankName, setModalBankName] = useState(false);
    const [modalDesignation, setModalDesignation] = useState(false);

    useEffect(() => {
        if (phoneNumberData?.length === 0) {
            fetchPhoneNumberData();
        }
    }, [phoneNumberData.length, fetchPhoneNumberData]);

    useEffect(() => {
        if(designationOptions?.length === 0) {
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("designation", access_token);
        }
    }, []);

    useEffect(() => {
        if(taxCompanyData){
            setFormData(prev => ({
                ...prev,
                rocNumber: taxCompanyData.rocNumber || '',
                incorporationDate: taxCompanyData.incorporationDate
                    ? new Date(taxCompanyData.incorporationDate).toISOString().split('T')[0] 
                    : '',
                scpAccountNo: taxCompanyData.scpAccountNo || '',
                tapAccountNo: taxCompanyData.tapAccountNo || '',
            }))
        }else{
            const access_token = localStorage.getItem("accessToken");
            fetchTax(access_token, "company");
        }
    }, [taxCompanyData]);

    useEffect(() => {
        if(natureOfBusinessOptions?.length === 0){
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("nature-of-business", access_token);
        }
    }, [natureOfBusinessOptions]);

    useEffect(() => {
        if(bankNameOptions?.length === 0){
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("bank-name", access_token);
        }
    }, [bankNameOptions]);

    useEffect(() => {
        if (!organizationDetail) {
            const token = localStorage.getItem("accessToken");
            fetchoOganizationDetail(token);
        }
    }, [pathname, organizationDetail, fetchoOganizationDetail]);

    useEffect(() => {
        const fetchStateList = async () => {
            const countryId = user?.organization?.organizationDetail?.countryId;
            if (countryId) {
                await fetchStateData(countryId);
            }
        };

        if (stateData?.length === 0 && user?.organization?.organizationDetail?.countryId) {
            fetchStateList();
        }
    }, [stateData?.length, user?.organization?.organizationDetail?.countryId, fetchStateData]);
    
    useEffect(() => {
        if (organizationDetail) {
            const currentSeparator = formData.fieldSeparator || "-";
            
            setFormData(prev => ({
                ...prev,
                name: organizationDetail?.name || "",
                businessLocation: organizationDetail?.Country?.name || "",
                industry: organizationDetail?.Industry?.uuid,
                dateFormat: organizationDetail?.dateFormat,
                fieldSeparator: currentSeparator,
                addressLine1: organizationDetail.addressLine1 || "",
                addressLine2: organizationDetail.addressLine2 || "",
                state: organizationDetail.State?.id || "",
                city: organizationDetail.City?.id || "",
                pincode: organizationDetail.postalCode || "",
                contactMailId: organizationDetail?.user?.email || "",
                bankNameUuid: organizationDetail?.bankNameUuid || "",
                natureOfBusinessesUuid: organizationDetail?.natureOfBusinessesUuid || "",
                bankAccountName: organizationDetail?.bankAccountName || "",
                bankAccountNumber: organizationDetail?.bankAccountNumber || "",
                website: organizationDetail?.website || "",
                foreignWorkers: organizationDetail?.foreignWorkers || 0,
                localWorkers: organizationDetail?.localWorkers || 0,
                companyEmail: organizationDetail?.companyEmail || "",
                companyPhone: organizationDetail?.companyPhone || "",
                phoneCode: organizationDetail?.phoneCode || "+673",
                flagIso: organizationDetail?.flagIso || "🇧🇳",
                dateFormat: organizationDetail?.dateFormat || "",
                workLocationName: organizationDetail?.workLocationName || "",
                addressDetail: organizationDetail?.addressDetail || "",
                branchName: organizationDetail?.branchName || "",
                accountType: organizationDetail?.accountType || "",
                currency: organizationDetail?.currency || "",
                phoneCodeContactPerson: organizationDetail?.phoneCodeContactPerson || "+673",
                designationUuid: organizationDetail?.designationUuid || "",
                workEmailContactPerson: organizationDetail?.workEmailContactPerson || "",
                firstName: organizationDetail?.firstName || "",
                lastName: organizationDetail?.lastName || "",
                phoneContactPerson: organizationDetail?.phoneContactPerson || "",
            }));

            if (organizationDetail.State?.id && (!city || city.length === 0)) {
                fetchCityData(organizationDetail.State.id);
            }
        }
    }, [organizationDetail]);

    useEffect(() => {
        if (organizationDetail) {
            setExistingLogo(organizationDetail?.profileImagePath || null);
        }
    }, [organizationDetail]);

    useEffect(() => {
        if (industry?.length === 0) {
            const token = localStorage.getItem("accessToken");
            fetchIndustryData(token);
        }
    }, [pathname, industry]);

    const handlePhoneCodeSelect = async (selectedOption) => {
        if (selectedOption) {
            setFormData(prev => ({
                ...prev,
                phoneCode: selectedOption.label,
                businessLocation: selectedOption.name,
                flagIso: selectedOption.emoji,
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                phoneCode: '',
                businessLocation: '',
                flagIso: '',
            }));
        }
    };

    const handlePhoneCodeContactPersonSelect = async (selectedOption) => {
        if (selectedOption) {
            setFormData(prev => ({
                ...prev,
                phoneCodeContactPerson: selectedOption.label,
        }));
        } else {
            setFormData(prev => ({
                ...prev,
                phoneCodeContactPerson: '',
            }));
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };
    
    const handleLogoUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 1024 * 1024) {
            alert("File size should not exceed 1MB");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            setLogoPreview(reader.result);
        };
        reader.readAsDataURL(file);
        setFormData(prev => ({
            ...prev,
            logo: file
        }));
    };
    
    const handleSubmit = async () => {
        const data = new FormData();
        if (formData.logo) {
            data.append("logo", formData.logo);
        }
        data.append("name", formData.name);
        data.append("industry", formData.industry);
        data.append("addressLine1", formData.addressLine1);
        data.append("addressLine2", formData.addressLine2 || "");
        data.append("city", formData.city ? Number(formData.city) : "");
        data.append("state", formData.state ? Number(formData.state) : "");
        data.append("pincode", formData.pincode || "");
        data.append("bankNameUuid", formData.bankNameUuid || "");
        data.append("natureOfBusinessesUuid", formData.natureOfBusinessesUuid || "");
        data.append("bankAccountName", formData.bankAccountName || "");
        data.append("bankAccountNumber", formData.bankAccountNumber || "");
        data.append("website", formData.website || "");
        data.append("companyEmail", formData.companyEmail || "");
        data.append("companyPhone", formData.companyPhone || "");
        data.append("phoneCode", formData.phoneCode || "");
        data.append("flagIso", formData.flagIso || "");
        data.append("dateFormat", formData.dateFormat || "");
        data.append("workLocationName", formData.workLocationName || "");
        data.append("addressDetail", formData.addressDetail || "");
        data.append("branchName", formData.branchName || "");
        data.append("accountType", formData.accountType || "");
        data.append("currency", formData.currency || "");
        data.append("phoneCodeContactPerson", formData.phoneCodeContactPerson || "");
        data.append("designationUuid", formData.designationUuid || "");
        data.append("workEmailContactPerson", formData.workEmailContactPerson || "");
        data.append("firstName", formData.firstName || "");
        data.append("lastName", formData.lastName || "");
        data.append("phoneContactPerson", formData.phoneContactPerson || "");
        const token = localStorage.getItem("accessToken");
        const response = await updateOganizationDetail(data, token);
        if(response){
            await fetchoOganizationDetail(token);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            });
            setShowFormOrganizationProfiles(false)
        }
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

    const getDateFormat = (separator) => {
        const option = separatorOptions.find(opt => opt.value === separator);
        return option ? option.format : "DD-MM-YYYY";
    };

    const formatDateBySeparator = (date, separator) => {
        if (!date) return "";
        return dayjs(date).format(getDateFormat(separator));
    };

    const handleFieldSeparatorChange = (e) => {
        const newSeparator = e.target.value;
        const newDateFormat = organizationDetail?.createdAt 
            ? formatDateBySeparator(organizationDetail.createdAt, newSeparator)
            : "";
        
        setFormData(prev => ({
            ...prev,
            fieldSeparator: newSeparator,
            dateFormat: newDateFormat
        }));
    };

    const handleNatureOfBusinessSubmit = async (name) => {
        const formData = { name };
        const access_token = localStorage.getItem("accessToken");
        const response = await createOrganizationSetting(formData, "nature-of-business", access_token);
        if(response){
          await fetchOrganizationSetting("nature-of-business", access_token);
          toast.success(response, {
            autoClose: 3000,
            closeButton: false,
            hideProgressBar: true,
            position: "top-center",
            theme: "colored"
          })
          setModalNatureOfBusiness(false);
        }
    }

    const handleNatureOfBusinessSelect = async (selectedOption) => {
        if(selectedOption.value == "create-new-data"){
            setModalNatureOfBusiness(!modalNatureOfBusiness);
        }else{
            setFormData(prev => ({
                ...prev,
                natureOfBusinessesUuid: selectedOption.value,
            }));
        }
    };

    const handleBankNameSubmit = async (name) => {
        const formData = { name };
        const access_token = localStorage.getItem("accessToken");
        const response = await createOrganizationSetting(formData, "bank-name", access_token);
        if(response){
          await fetchOrganizationSetting("bank-name", access_token);
          toast.success(response, {
            autoClose: 3000,
            closeButton: false,
            hideProgressBar: true,
            position: "top-center",
            theme: "colored"
          })
          setModalBankName(false);
        }
    }

    const handleBankNameSelect = async (selectedOption) => {
        if(selectedOption.value == "create-new-data"){
            setModalBankName(!modalBankName);
        }else{
            setFormData(prev => ({
                ...prev,
                bankNameUuid: selectedOption.value,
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

    const CustomControl = (props) => (
        <components.Control {...props}>
            <span className="pr-1 pl-2 text-xl">
                <MapPin />
            </span>
            {props.children}
        </components.Control>
    );
    
    return (
        <div className="w-full flex-1 flex flex-col items-start justify-start p-5 bg-gray-td-200 overflow-y-scroll">
            <div className="w-full flex-1 p-5 bg-white rounded-md">
                <div className="w-full space-y-10">
                    <div className="w-1/2 flex flex-col space-y-10">
                        {showFormOrganizationProfiles === "organisation profile" ? (
                            <div className="w-full flex flex-col space-y-5">
                                {/* Organisation Logo */}
                                <div className="mb-6 flex flex-col space-y-2">
                                    <label className="block text-base font-light">Organisation Logo</label>
                                    <div className="flex items-start">
                                        <div className="border border-blue-td-500 rounded w-56 h-24 flex items-center justify-center relative">
                                            {logoPreview || existingLogo ? (
                                                <div className="relative w-full h-full">
                                                    <img 
                                                        src={logoPreview || `${baseUrl}${existingLogo}`}
                                                        alt="Logo Preview" 
                                                        className="w-full h-full object-contain"
                                                    />
                                                    {/* Action buttons overlay */}
                                                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center space-x-2 opacity-0 hover:opacity-100 transition-opacity duration-200">
                                                        <button 
                                                            type="button" 
                                                            className="bg-red-td-50 rounded px-2 py-1 text-red-td-500 font-medium flex items-center justify-center space-x-2"
                                                            onClick={() => {
                                                                setLogoPreview(null);
                                                                setExistingLogo(null);
                                                                setFormData({...formData, logo: null});
                                                                // Clear the file input
                                                                const fileInput = document.getElementById('logo-upload');
                                                                if (fileInput) fileInput.value = '';
                                                            }}
                                                        >
                                                            <ArrowClockwise size={14} weight="fill" />
                                                            <span>Remove</span>
                                                        </button>
                                                        <label 
                                                            htmlFor="logo-reupload" 
                                                            className="bg-blue-td-50 rounded px-2 py-1 text-blue-td-500 font-medium flex items-center justify-center space-x-2"
                                                        >
                                                            <ArrowClockwise size={14} weight="fill" />
                                                            <span>Reupload</span>
                                                        </label>
                                                        <input
                                                            type="file" 
                                                            accept="image/*" 
                                                            id="logo-reupload" 
                                                            className="hidden" 
                                                            onChange={handleLogoUpload}
                                                        />
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <input
                                                        type="file" 
                                                        accept="image/*" 
                                                        id="logo-upload" 
                                                        className="hidden" 
                                                        onChange={handleLogoUpload}
                                                    />
                                                    <label 
                                                        htmlFor="logo-upload" 
                                                        className="flex flex-col items-center justify-center cursor-pointer text-center space-y-2"
                                                    >
                                                        <UploadSimple size={24} className="text-gray-400" />
                                                        <span className="text-blue-500 text-sm font-medium underline">Upload Logo</span>
                                                    </label>
                                                </>
                                            )}
                                        </div>
                                        <div className="ml-4 flex-1 flex flex-col space-y-2">
                                            <p className="text-gray-700 text-sm font-light">This logo will be displayed on documents such as Payslip and ESS portal.</p>
                                            <p className="text-gray-500 text-xs font-light">Preferred Image Size: 240 × 240 pixels @ 72 DPI, Maximum size of 1MB. Accepted File Formats: PNG, JPG, and JPEG.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Organisation Name */}
                                <div className="flex-1 min-w-64 space-y-2">
                                    <ReuseableInput
                                        label="Organisation Name"
                                        id="name"
                                        name="name"
                                        placeholder="Organisation Name..."
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        isInfo={true}
                                        infoDescription={"Enter your registered business name as per ROC. This name will appear on all official forms and payslips."}
                                        isIcon={true}
                                        iconFor={"suitcase"}
                                    />
                                </div>

                                {/* Email and Phone */}
                                <div className="flex flex-wrap gap-4">
                                    {/* email */}
                                    <ReuseableInput
                                        label="Company Email Address"
                                        id="companyEmail"
                                        name="companyEmail"
                                        placeholder="Company Email Address..."
                                        value={formData.companyEmail}
                                        onChange={handleInputChange}
                                        required
                                        isIcon={true}
                                        iconFor={"email"}
                                    />
                                    {/* Phone */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="phoneNumber" className="block text-base font-normal">
                                            Company Phone Number <span className="text-blue-td-500">*</span>
                                        </label>
                                        <div className="flex items-center group">
                                            <Select
                                                options={phoneNumberData}
                                                onChange={handlePhoneCodeSelect}
                                                className="w-30 z-20"
                                                value={phoneNumberData.find((option) => option.label === `+${formData.phoneCode}`)}
                                                formatOptionLabel={(option, { context }) => (
                                                    <div className="flex items-center">
                                                        <img src={flagImage({ emoji: option.emoji, country: option.country })} className="w-10 mr-2 object-contain" />
                                                        {context === "menu" ? (
                                                            <span>{option.country} +{option.label}</span>
                                                        ) : (
                                                            <span>{option.label}</span>
                                                        )}
                                                    </div>
                                                )}
                                                classNames={{
                                                    control: () =>
                                                    "!rounded-none !rounded-l-md !border-2 !border-gray-300 !duration-300 !ease-in-out !transition-all !bg-white !shadow-none !h-full group-hover:!border-blue-td-500 group-hover:!shadow-md group-hover:!shadow-blue-300 focus:!border-blue-td-500",
                                                    valueContainer: () => "!px-2 !py-1",
                                                    indicatorsContainer: () => "!px-1",
                                                }}
                                                styles={{
                                                    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                                }}
                                            />
                                            <input
                                                type="number"
                                                id="companyPhone"
                                                name="companyPhone"
                                                value={formData.companyPhone}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    if (value.length <= 7) {
                                                        handleInputChange(e);
                                                    }
                                                }}
                                                className="flex-1 px-4 py-2 border-2 border-l-0 border-gray-300 rounded-r-md bg-white 
                                                focus:outline-none focus:ring-2 focus:ring-blue-td-500 focus:border-blue-td-500 
                                                duration-300 ease-in-out transition-all 
                                                group-hover:border-blue-td-500 group-hover:shadow-md group-hover:shadow-blue-300"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Nature of Business And  Industry*/}
                                <div className="flex flex-wrap gap-4">
                                    {/* Nature of Business */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="rocNumber" className="block text-base font-light">
                                            Nature of Business<span className="text-blue-td-500">*</span>
                                        </label>
                                        <Select
                                            options={natureOfBusinessOptions}
                                            onChange={handleNatureOfBusinessSelect}
                                            value={natureOfBusinessOptions?.find(option => option.value === formData.natureOfBusinessesUuid) || null}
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
                                            components={{ 
                                            Option: (props) => (
                                                <CustomOption 
                                                    props={props} 
                                                    onCreateNew={() => setModalNatureOfBusiness(true)}
                                                    createNewLabel="New Nature of Business"
                                                />
                                            )
                                            }}
                                            menuPortalTarget={document.body}
                                            filterOption={(option, rawInput) => {
                                                if (option.value === "create-new-data") {
                                                    return true;
                                                }
                                                return option.label.toLowerCase().includes(rawInput.toLowerCase());
                                            }}
                                        />
                                    </div>
                                    {/* Industry */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <ReuseableInput
                                            label="Industry"
                                            id="industry"
                                            name="industry"
                                            value={formData.industry}
                                            onChange={handleInputChange}
                                            as="select"
                                        >
                                            <option value="" hidden>Select The Industry</option>
                                            {industry?.map(el => {
                                                return (
                                                    <option value={el.uuid} key={el.uuid}>{el.name}</option>
                                                )
                                            })}
                                        </ReuseableInput>
                                    </div>
                                </div>

                                {/* Business Location */}
                                <div className="flex-1 min-w-64 space-y-2">
                                    <ReuseableInput
                                        label="Business Location"
                                        id="businessLocation"
                                        name="businessLocation"
                                        placeholder="Business Location..."
                                        value={formData.businessLocation}
                                        onChange={handleInputChange}
                                        required
                                        flagIso={formData?.flagIso}
                                    />
                                </div>

                                {/* Website */}
                                <div className="flex-1 min-w-64 space-y-2">
                                    <ReuseableInput
                                        label="Website"
                                        id="website"
                                        name="website"
                                        placeholder="Website..."
                                        value={formData.website}
                                        onChange={handleInputChange}
                                        required
                                        isInfo={true}
                                        infoDescription={"Enter your company’s website domain. Make sure to include the full address, e.g., www.yourdomain.com"}
                                    />
                                </div>

                                {/* Date Format */}
                                <div className="flex-1 min-w-64 space-y-2">
                                    <ReuseableInput
                                        label="Date Format"
                                        id="dateFormat"
                                        name="dateFormat"
                                        value={formData.dateFormat}
                                        onChange={handleInputChange}
                                        as="select"
                                        isInfo={true}
                                        infoDescription={"Ensure this date format is consistent across all payslips, ESS portal, and other reports."}
                                    >
                                        <option value="">Select The Date Format</option>
                                        {OrganisationDateFormat?.map(el => (
                                            <option value={el}>{el}</option>
                                        ))}
                                    </ReuseableInput>
                                </div>
                            </div>
                        ) : showFormOrganizationProfiles === "organisation address" ? (
                            <div className="w-full space-y-5">
                                <label className="block text-xl font-bold">
                                    Organisation Address<span className="text-blue-td-500">*</span>
                                </label>
                                <div className="w-full flex flex-col space-y-5">
                                    {/* Work Location Name */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <ReuseableInput
                                            id="workLocationName"
                                            name="workLocationName"
                                            placeholder="Work Location Name..."
                                            value={formData.workLocationName}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                    </div>
                                    {/* Address Detail */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <ReuseableInput
                                            id="addressDetail"
                                            name="addressDetail"
                                            placeholder="Address Detail..."
                                            value={formData.addressDetail}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                    </div>
                                    {/* Address Line 1 */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <ReuseableInput
                                            id="addressLine1"
                                            name="addressLine1"
                                            placeholder="Address Line 1..."
                                            value={formData.addressLine1}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                    </div>
                                    {/* Address Line 1 */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <ReuseableInput
                                            id="addressLine2"
                                            name="addressLine2"
                                            placeholder="Address Line 2..."
                                            value={formData.addressLine2}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                    </div>
                                    {/* City */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <ReuseableInput
                                            id="city"
                                            name="city"
                                            placeholder="City..."
                                            value={formData.city}
                                            onChange={handleInputChange}
                                            required
                                            as="select"
                                            isIcon={true}
                                            iconFor={"location"}
                                        >
                                            <option value="" disabled hidden>Select City</option>
                                            {city?.map((cityItem) => (
                                                <option key={cityItem?.id} value={cityItem?.id}>{cityItem?.name}</option> 
                                            ))}
                                        </ReuseableInput>
                                    </div>
                                    {/* State, Pincode */}
                                    <div className="flex flex-wrap gap-4">
                                        <ReuseableInput
                                            id="state"
                                            name="state"
                                            placeholder="District..."
                                            value={formData.state}
                                            onChange={handleInputChange}
                                            required
                                            as="select"
                                            isIcon={true}
                                            iconFor={"location"}
                                        >
                                            <option value="" disabled hidden>Select District</option>
                                            {stateData?.map((state) => (
                                                <option key={state?.id} value={state?.id}>{state?.name}</option> 
                                            ))}
                                        </ReuseableInput>

                                        <ReuseableInput
                                            id="pincode"
                                            name="pincode"
                                            placeholder="Postal Code..."
                                            value={formData.pincode}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                    </div>
                                    {/* Business Location */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <ReuseableInput
                                            label="Business Location"
                                            id="businessLocation"
                                            name="businessLocation"
                                            placeholder="Business Location..."
                                            value={formData.businessLocation}
                                            onChange={handleInputChange}
                                            required
                                            flagIso={formData?.flagIso}
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : showFormOrganizationProfiles === "organisation bank Detail" ? (
                            <div className="w-full space-y-5">
                                <label className="block text-xl font-bold">
                                    Organisation Bank Details<span className="text-blue-td-500">*</span>
                                </label>
                                <div className="w-full flex flex-col space-y-5">
                                    <div className="flex-1 min-w-64 space-y-2">
                                        {/* bank Name */}
                                        <Select
                                            options={bankNameOptions}
                                            onChange={handleBankNameSelect}
                                            value={bankNameOptions?.find(
                                                (option) => option.value === formData.bankNameUuid
                                            ) || null}
                                            className="w-full bg-transparent border focus:ring-0 outline-none text-sm rounded-lg"
                                            classNames={{
                                                control: () =>
                                                "!rounded-none !rounded-lg !border !border-gray-300 !bg-white !shadow-none !h-full",
                                                valueContainer: () => "!px-2 !py-1",
                                                indicatorsContainer: () => "!px-1",
                                            }}
                                            styles={{
                                                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                            }}
                                            components={{
                                                Control: CustomControl,
                                                Option: (props) => (
                                                <CustomOption
                                                    props={props}
                                                    onCreateNew={() => setModalBankName(true)}
                                                    createNewLabel="New Nature of Business"
                                                />
                                                ),
                                            }}
                                            menuPortalTarget={document.body}
                                            filterOption={(option, rawInput) => {
                                                if (option.value === "create-new-data") {
                                                return true;
                                                }
                                                return option.label.toLowerCase().includes(rawInput.toLowerCase());
                                            }}
                                        />
                                        {/* Bank Account Name */}
                                        <ReuseableInput
                                            label={"Bank Account Name"}
                                            id="bankAccountName"
                                            name="bankAccountName"
                                            placeholder="Bank Account Name..."
                                            value={formData.bankAccountName}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                            isInfo={true}
                                            infoDescription={"Account name as per bank records, used for managing payslips and complying with legal processes."}
                                            labelUnshow={true}
                                        />
                                        {/* Bank Account Number */}
                                        <ReuseableInput
                                            id="bankAccountNumber"
                                            name="bankAccountNumber"
                                            placeholder="Bank Account Number..."
                                            value={formData.bankAccountNumber}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                        {/* Branch Name */}
                                        <ReuseableInput
                                            id="branchName"
                                            name="branchName"
                                            placeholder="Branch Name..."
                                            value={formData.branchName}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                        {/* Account Type */}
                                        <ReuseableInput
                                            id="accountType"
                                            name="accountType"
                                            value={formData.accountType}
                                            onChange={handleInputChange}
                                            as="select"
                                            isIcon={true}
                                            iconFor={"location"}
                                        >
                                            <option value="" hidden>Account Type</option>
                                            {accountTypeBankDetails?.map(el => {
                                                return (
                                                    <option value={el} key={el}>{el}</option>
                                                )
                                            })}
                                        </ReuseableInput>
                                        {/* Currency */}
                                        <ReuseableInput
                                            id="currency"
                                            name="currency"
                                            placeholder="Currency..."
                                            value={formData.currency}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : showFormOrganizationProfiles === "contact person" ? (
                            <div className="w-full space-y-5">
                                <label className="block text-xl font-bold">
                                    Contact Person<span className="text-blue-td-500">*</span>
                                </label>
                                <div className="w-full flex flex-col space-y-5">
                                    {/* name */}
                                    <div className="flex flex-wrap gap-4">
                                        {/* First Name */}
                                        <ReuseableInput
                                            id="firstName"
                                            name="firstName"
                                            placeholder="First Name..."
                                            value={formData.firstName}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                        {/* Last Name */}
                                        <ReuseableInput
                                            id="lastName"
                                            name="lastName"
                                            placeholder="Last Name..."
                                            value={formData.lastName}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                    </div>
                                    {/* Designation */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <div className="flex items-center group">
                                            <Select
                                                options={designationOptions}
                                                onChange={handleDesignationSelect}
                                                value={designationOptions.find((option) => option.value === `${formData.designationUuid}`)}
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
                                                components={{
                                                    Control: CustomControl,
                                                    Option: (props) => (
                                                    <CustomOption
                                                        props={props}
                                                        onCreateNew={() => setModalBankName(true)}
                                                        createNewLabel="New Nature of Business"
                                                    />
                                                    ),
                                                }}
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
                                    {/* Work Email */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <ReuseableInput
                                            id="workEmailContactPerson"
                                            name="workEmailContactPerson"
                                            placeholder="Work Email..."
                                            value={formData.workEmailContactPerson}
                                            onChange={handleInputChange}
                                            required
                                            isIcon={true}
                                            iconFor={"location"}
                                        />
                                    </div>
                                    {/* Phone */}
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <div className="flex items-center group">
                                            <Select
                                                options={phoneNumberData}
                                                onChange={handlePhoneCodeContactPersonSelect}
                                                className="w-30 z-20"
                                                value={phoneNumberData.find((option) => option.label === `${formData.phoneCodeContactPerson}`)}
                                                formatOptionLabel={(option, { context }) => (
                                                    <div className="flex items-center">
                                                        <img src={flagImage({ emoji: option.emoji, country: option.country })} className="w-10 mr-2 object-contain" />
                                                        {context === "menu" ? (
                                                            <span>{option.country} +{option.label}</span>
                                                        ) : (
                                                            <span>{option.label}</span>
                                                        )}
                                                    </div>
                                                )}
                                                classNames={{
                                                    control: () =>
                                                    "!rounded-none !rounded-l-md !border-2 !border-gray-300 !duration-300 !ease-in-out !transition-all !bg-white !shadow-none !h-full group-hover:!border-blue-td-500 group-hover:!shadow-md group-hover:!shadow-blue-300 focus:!border-blue-td-500",
                                                    valueContainer: () => "!px-2 !py-1",
                                                    indicatorsContainer: () => "!px-1",
                                                }}
                                                styles={{
                                                    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                                }}
                                            />
                                            <input
                                                type="number"
                                                id="phoneContactPerson"
                                                name="phoneContactPerson"
                                                value={formData.phoneContactPerson}
                                                onChange={(e) => {
                                                    const value = e.target.value;
                                                    if (value.length <= 7) {
                                                        handleInputChange(e);
                                                    }
                                                }}
                                                className="flex-1 px-4 py-2 border-2 border-l-0 border-gray-300 rounded-r-md bg-white duration-300 ease-in-out transition-all right-0 outline-none group-hover:border-blue-td-500 group-hover:shadow-md group-hover:shadow-blue-300"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="w-full flex flex-col space-y-5">
                                {/* bottom done */}
                                <div className="flex flex-wrap gap-4">
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="rocNumber" className="block text-base font-light">
                                            ROC Number<span className="text-blue-td-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            disabled
                                            id="rocNumber"
                                            name="rocNumber"
                                            placeholder="ROC Number..."
                                            value={formData.rocNumber || ""}
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                        />
                                    </div>
                                </div>
                                {/* Business Location and Industry */}
                                <div className="flex flex-wrap gap-4">
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="rocNumber" className="block text-base font-light">
                                            TAP Account No<span className="text-blue-td-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            disabled
                                            id="tapAccountNo"
                                            name="tapAccountNo"
                                            placeholder="TAP Account No..."
                                            value={formData.tapAccountNo || ""}
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="rocNumber" className="block text-base font-light">
                                            SCP Account No<span className="text-blue-td-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            disabled
                                            id="scpAccountNo"
                                            name="scpAccountNo"
                                            placeholder="SCP Account No..."
                                            value={formData.scpAccountNo || ""}
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="rocNumber" className="block text-base font-light">
                                            Incorporation Date<span className="text-blue-td-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            disabled
                                            id="incorporationDate"
                                            name="incorporationDate"
                                            placeholder="SCP Account No..."
                                            value={formData.incorporationDate || ""}
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-4">
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="rocNumber" className="block text-base font-light">
                                            No. of Local Workers<span className="text-blue-td-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            disabled
                                            id="localWorkers"
                                            name="localWorkers"
                                            placeholder="Local Workers..."
                                            value={formData.localWorkers}
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="rocNumber" className="block text-base font-light">
                                            No. of Foreign Workers<span className="text-blue-td-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            disabled
                                            id="foreignWorkers"
                                            name="foreignWorkers"
                                            placeholder="Foreign Workers..."
                                            value={formData.foreignWorkers}
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-64 space-y-2">
                                            <label htmlFor="rocNumber" className="block text-base font-light">
                                                Nature of Business<span className="text-blue-td-500">*</span>
                                            </label>
                                            <Select
                                                options={natureOfBusinessOptions}
                                                onChange={handleNatureOfBusinessSelect}
                                                value={natureOfBusinessOptions?.find(option => option.value === formData.natureOfBusinessesUuid) || null}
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
                                                components={{ 
                                                Option: (props) => (
                                                    <CustomOption 
                                                        props={props} 
                                                        onCreateNew={() => setModalNatureOfBusiness(true)}
                                                        createNewLabel="New Nature of Business"
                                                    />
                                                )
                                                }}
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
                                <div className="flex flex-wrap gap-4">          
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="industry" className="block text-base font-light">
                                            Industry<span className="text-blue-td-500">*</span>
                                        </label>
                                        <select 
                                            name="industry" 
                                            id="industry"
                                            value={formData.industry}
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                        >
                                            <option name="" id="" hidden>Select The Industry</option>
                                            {industry?.map(el => {
                                                return (
                                                    <option value={el.uuid} key={el.uuid}>{el.name}</option>
                                                )
                                            })}
                                        </select>
                                    </div>
                                </div>

                                {/* Date Format and Field Separator */}
                                <div className="flex flex-wrap gap-4">
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="dateFormat" className="block text-base font-light">
                                            Date Format<span className="text-blue-td-500">*</span>
                                        </label>
                                        <input
                                            disabled
                                            type="text"
                                            id="dateFormat"
                                            name="dateFormat"
                                            value={formData.dateFormat}
                                            placeholder="Date will be formatted based on separator"
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base bg-gray-50"
                                        />
                                        <p className="text-gray-500 text-xs">
                                            Format: {getDateFormat(formData.fieldSeparator)} 
                                            <span className="ml-2 text-gray-400">
                                                (Example: {dayjs().format(getDateFormat(formData.fieldSeparator))})
                                            </span>
                                        </p>
                                    </div>
                                    <div className="flex-1 min-w-64 space-y-2">
                                        <label htmlFor="fieldSeparator" className="block text-base font-light">
                                            Field Separator
                                        </label>
                                        <div className="relative">
                                            <select
                                                id="fieldSeparator"
                                                name="fieldSeparator"
                                                value={formData.fieldSeparator}
                                                onChange={handleFieldSeparatorChange}
                                                className="w-full px-2 py-2 border border-gray-300 rounded-md text-base appearance-none focus:ring-2 focus:ring-blue-td-500 focus:border-transparent"
                                            >
                                                {separatorOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <CaretDownIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>

                                {/* Organisation Address */}
                                <div className="space-y-2">
                                    <label className="block text-base font-semibold">
                                        Organisation Address<span className="text-blue-td-500">*</span>
                                    </label>
                                    <p className="text-gray-600 text-sm font-light">This will be considered as the address of your primary work location.</p>
                                    <div className="space-y-4">
                                        <input
                                            type="text"
                                            id="addressLine1"
                                            name="addressLine1"
                                            value={formData.addressLine1}
                                            placeholder="Address Line 1"
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                        />
                                        <input
                                            type="text"
                                            id="addressLine2"
                                            name="addressLine2"
                                            value={formData.addressLine2}
                                            placeholder="Address Line 2"
                                            onChange={handleInputChange}
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                        />
                                    </div>
                                    
                                    {/* State, City, Pincode */}
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="relative">
                                            <select
                                            value={formData.state}
                                            onChange={handleStateSelect}
                                            className="w-full p-3 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-blue-td-500 focus:border-transparent"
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
                                            className="w-full p-3 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-blue-td-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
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
                                            className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-td-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                {/* Bank Account Details */}
                                <div className="space-y-2">
                                    <label className="block text-base font-semibold">
                                        Bank Account Details<span className="text-blue-td-500">*</span>
                                    </label>
                                    <div className="flex flex-wrap gap-4">
                                        <div className="flex-1 min-w-64 space-y-2">
                                            <label htmlFor="rocNumber" className="block text-base font-light">
                                                Bank Name<span className="text-blue-td-500">*</span>
                                            </label>
                                            <Select
                                                options={bankNameOptions}
                                                onChange={handleBankNameSelect}
                                                value={bankNameOptions?.find(option => option.value === formData.bankNameUuid) || null}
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
                                                components={{ 
                                                Option: (props) => (
                                                    <CustomOption 
                                                        props={props} 
                                                        onCreateNew={() => setModalBankName(true)}
                                                        createNewLabel="New Nature of Business"
                                                    />
                                                )
                                                }}
                                                menuPortalTarget={document.body}
                                                filterOption={(option, rawInput) => {
                                                if (option.value === "create-new-data") {
                                                    return true;
                                                }
                                                return option.label.toLowerCase().includes(rawInput.toLowerCase());
                                                }}
                                            />
                                        </div>
                                        <div className="flex-1 min-w-64 space-y-2">
                                            <label htmlFor="rocNumber" className="block text-base font-light">
                                                Bank Account Name<span className="text-blue-td-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                id="bankAccountName"
                                                name="bankAccountName"
                                                placeholder="Bank Account Name..."
                                                value={formData.bankAccountName}
                                                onChange={handleInputChange}
                                                className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-64 space-y-2">
                                            <label htmlFor="rocNumber" className="block text-base font-light">
                                                Bank Account Number<span className="text-blue-td-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                id="bankAccountNumber"
                                                name="bankAccountNumber"
                                                placeholder="Foreign Workers..."
                                                value={formData.bankAccountNumber}
                                                onChange={handleInputChange}
                                                className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-base font-semibold">
                                        Contact Person<span className="text-blue-td-500">*</span>
                                    </label>
                                    <div className="flex flex-wrap gap-4">
                                        <div className="flex-1 min-w-64 space-y-2">
                                            <label htmlFor="rocNumber" className="block text-base font-light">
                                                Website<span className="text-blue-td-500">*</span>
                                            </label>
                                            {formData.website ? (
                                                <a href={formData?.website} target="_blank">
                                                    <div className="py-2 px-2 w-fit bg-blue-50 rounded-md text-blue-400">
                                                        {formData?.website}
                                                    </div>
                                                </a>
                                            ) : (
                                                <input
                                                    type="text"
                                                    id="website"
                                                    name="website"
                                                    placeholder="Bank Account Name..."
                                                    value={formData.website}
                                                    onChange={handleInputChange}
                                                    className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                    {/* Submit Button */}
                    <div className="w-1/2 flex items-center justify-between pt-5 border-t-[1px]">
                        <div className="flex items-start justify-start space-x-4">
                            <ButtonReusable title={"save"} action={handleSubmit} isLoading={loading} />
                            {!loading && <ButtonReusable title={"cancel"} action={()=>setShowFormOrganizationProfiles(false)} isBLue={false} />}
                        </div>
                        <p className="text-red-td-400 text-sm">* indicates mandatory fields</p>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={modalNatureOfBusiness}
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
                    setShowModal={setModalNatureOfBusiness} 
                    submit={handleNatureOfBusinessSubmit}
                    isSingle={true}
                    label={"Nature of Business"}
                    titleForm={"Nature of Business"}
                />
            </Modal>

            <Modal
                isOpen={modalBankName}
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
                    setShowModal={setModalBankName} 
                    submit={handleBankNameSubmit}
                    isSingle={true}
                    label={"Bank Name"}
                    titleForm={"Bank Name"}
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
        </div>
    );
}

export default OrganisationProfileForm;