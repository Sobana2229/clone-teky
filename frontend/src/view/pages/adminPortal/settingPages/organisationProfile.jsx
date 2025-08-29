import { useEffect, useState } from "react";
import { dummyLoops, tabOrganisationProfiles } from "../../../../../data/dummy";
import HeaderReusable from "../../../component/setting/headerReusable";
import { ArrowRight, CaretDownIcon, EnvelopeSimple, Info, Star, UploadSimple } from "@phosphor-icons/react";
import CardSetting from "../../../component/setting/cardSetting";
import { useLocation } from "react-router-dom";
import { formatNicknameFromEmail } from "../../../../../helper/globalHelper";
import { toast } from "react-toastify";
import organizationStoreManagements from "../../../../store/tdPayroll/setting/organization";
const baseUrl = import.meta.env.VITE_BASEURL;
import dayjs from "dayjs";
import configurationStoreManagements from "../../../../store/tdPayroll/configuration";
import authStoreManagements from "../../../../store/tdPayroll/auth";
import LoadingIcon from "../../../component/loadingIcon";
import taxStoreManagements from "../../../../store/tdPayroll/setting/tax";
import CustomOption from "../../../component/customOption";
import Modal from "react-modal";
import Select from "react-select";
import FormModal from "../../../component/formModal";

function OrganisationProfile() {
    const { loading, fetchoOganizationDetail, organizationDetail, updateOganizationDetail, createOrganizationSetting, natureOfBusinessOptions, fetchOrganizationSetting, bankNameOptions } = organizationStoreManagements();
    const { fetchTax, taxCompanyData } = taxStoreManagements();
    const { user } = authStoreManagements();
    const { 
        fetchStateData,
        stateData,
        fetchCityData,
        fetchIndustryData,
        industry,
        city 
    } = configurationStoreManagements();
    const {pathname} = useLocation();
    const [activeTab, setActiveTab] = useState(tabOrganisationProfiles[0]);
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
    });
    const [cardData, setCardData] = useState({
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
        contactMailId: ""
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
                dateFormat: organizationDetail?.createdAt 
                    ? formatDateBySeparator(organizationDetail.createdAt, currentSeparator)
                    : "",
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
            }));
            
            setCardData(prev => ({
                ...prev,
                name: organizationDetail?.name || "",
                businessLocation: organizationDetail?.Country?.name || "",
                industry: organizationDetail?.Industry?.name,
                dateFormat: organizationDetail?.createdAt 
                    ? formatDateBySeparator(organizationDetail.createdAt, currentSeparator)
                    : "",
                fieldSeparator: currentSeparator,
                addressLine1: organizationDetail.addressLine1 || "",
                addressLine2: organizationDetail.addressLine2 || "",
                state: organizationDetail.State?.name || "",
                city: organizationDetail.City?.name || "",
                pincode: organizationDetail.postalCode || "",
                contactMailId: "",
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
        
        setCardData(prev => ({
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

    return (
        <div className="w-full h-full flex flex-col items-start justify-start">
            <HeaderReusable isTabsNotTittle={true} tabs={tabOrganisationProfiles} activeTab={activeTab} setActiveTab={setActiveTab} />
            <div className="w-full h-full p-5 overflow-y-scroll">
                <div className="w-full space-y-10">
                    <div className="w-[70%] flex flex-col space-y-10">
                        <div className="w-full flex flex-col space-y-2">
                            {/* Organisation Logo */}
                            <div className="mb-6 flex flex-col space-y-2">
                                <label className="block text-base font-light">Organisation Logo</label>
                                <div className="flex items-start">
                                    <div className="border border-dashed border-gray-300 rounded p-4 w-56 h-24 flex items-center justify-center relative">
                                        {logoPreview || existingLogo ? (
                                            <div className="relative w-full h-full">
                                                <img 
                                                    src={logoPreview || `${baseUrl}${existingLogo}`}
                                                    alt="Logo Preview" 
                                                    className="w-full h-full object-contain"
                                                />
                                                <button 
                                                    type="button" 
                                                    className="absolute top-0 right-0 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                                                    onClick={() => {
                                                        setLogoPreview(null);
                                                        setExistingLogo(null);
                                                        setFormData({...formData, logo: null});
                                                    }}
                                                >
                                                    ×
                                                </button>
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
                                                    className="flex items-center justify-center cursor-pointer text-center space-x-2"
                                                >
                                                <UploadSimple />
                                                    <span className="text-gray-500 text-sm font-light">UPLOAD LOGO</span>
                                                </label>
                                            </>
                                        )}
                                    </div>
                                    <div className="ml-4 flex-1 flex flex-col space-y-2">
                                        <p className="text-gray-700 text-sm font-light">This logo will be displayed on documents such as Payslip and TDS Worksheet.</p>
                                        <p className="text-gray-500 text-xs font-light">Preferred Image Size: 240 × 240 pixels @ 72 DPI, Maximum size of 1MB.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Organisation Name */}
                            <div className="flex flex-wrap gap-4">
                                <div className="flex-1 min-w-64 space-y-2">
                                    <label htmlFor="name" className="block text-base font-light">
                                        Organisation Name<span className="text-blue-500">*</span>
                                    </label>
                                    {/* <p className="text-gray-600 text-sm font-light">This is your registered business name which will appear in all the forms and payslips.</p> */}
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        placeholder="Organisation Name..."
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                    />
                                </div>
                                <div className="flex-1 min-w-64 space-y-2">
                                    <label htmlFor="rocNumber" className="block text-base font-light">
                                        ROC Number<span className="text-blue-500">*</span>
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
                                        TAP Account No<span className="text-blue-500">*</span>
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
                                        SCP Account No<span className="text-blue-500">*</span>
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
                                        Incorporation Date<span className="text-blue-500">*</span>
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
                                        No. of Local Workers<span className="text-blue-500">*</span>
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
                                        No. of Foreign Workers<span className="text-blue-500">*</span>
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
                                        Nature of Business<span className="text-blue-500">*</span>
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
                                    <label htmlFor="businessLocation" className="block text-base font-light">
                                        Business Location<span className="text-blue-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        disabled
                                        id="businessLocation"
                                        name="businessLocation"
                                        placeholder="Business Location..."
                                        value={formData.businessLocation}
                                        onChange={handleInputChange}
                                        className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                    />
                                </div>
                                <div className="flex-1 min-w-64 space-y-2">
                                    <label htmlFor="industry" className="block text-base font-light">
                                        Industry<span className="text-blue-500">*</span>
                                    </label>
                                    <select 
                                        name="industry" 
                                        id="industry"
                                        value={formData.industry}
                                        onChange={handleInputChange}
                                        className="w-full px-2 py-2 border border-gray-300 rounded-md text-base"
                                    >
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
                                        Date Format<span className="text-blue-500">*</span>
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
                                            className="w-full px-2 py-2 border border-gray-300 rounded-md text-base appearance-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                        </div>

                        {/* Organisation Address */}
                        <div className="space-y-2">
                            <label className="block text-base font-semibold">
                                Organisation Address<span className="text-blue-500">*</span>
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
                        </div>

                        {/* Bank Account Details */}
                        <div className="space-y-2">
                            <label className="block text-base font-semibold">
                                Bank Account Details<span className="text-blue-500">*</span>
                            </label>
                            <div className="flex flex-wrap gap-4">
                                <div className="flex-1 min-w-64 space-y-2">
                                    <label htmlFor="rocNumber" className="block text-base font-light">
                                        Bank Name<span className="text-blue-500">*</span>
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
                                        Bank Account Name<span className="text-blue-500">*</span>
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
                                        Bank Account Number<span className="text-blue-500">*</span>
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
                                Contact Person<span className="text-blue-500">*</span>
                            </label>
                            <div className="flex flex-wrap gap-4">
                                <div className="flex-1 min-w-64 space-y-2">
                                    <label htmlFor="rocNumber" className="block text-base font-light">
                                        Website<span className="text-blue-500">*</span>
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

                    <div className="w-[80%] space-y-2">
                        <h1 className="block text-base font-light">Filing Address</h1>
                        <p className="text-gray-600 text-sm font-light">This registered address will be used across all Forms and Payslips.</p>
                        <div className="w-full grid grid-cols-2 items-start justify-start gap-5">
                            <CardSetting data={cardData} cardFor="organisationProfile" />
                        </div>
                    </div>

                    <div className="w-full space-y-2">
                        <h1 className="block text-base font-light">Contact Information</h1>
                        <div className="w-[80%] border-[1px] rounded-md shadow-md p-5">
                            <div className="w-full flex space-x-10">
                                <div className="flex-1 space-y-5">
                                    <div className="w-full flex flex-col space-y-2">
                                        <h1 className="block text-base font-normal">Primary Contact Email Address</h1>
                                        <p className="text-gray-600 text-sm font-light w-[85%]">This email address receives reminders and email notifications from Zoho Payroll.</p>
                                    </div>
                                    <div className="w-full flex space-x-5">
                                        <div className="flex items-center justify-center">
                                            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center">
                                                <Star className="text-2xl text-orange-400" />
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-start justify-center space-y-2">
                                            <p className="text-gray-600 text-base font-medium capitalize">{formatNicknameFromEmail(formData?.contactMailId)}</p>
                                            <h1 className="block text-base font-light">{formData?.contactMailId}</h1>
                                        </div>
                                    </div>
                                </div>
                                <div className="w-1 h-40 flex items-center justify-center">
                                    <div className="w-[1px] h-full bg-gray-300"></div>
                                </div>
                                <div className="flex-1 space-y-5">
                                    <div className="w-full flex flex-col space-y-2">
                                        <h1 className="block text-base font-normal">Emails Are Sent Through</h1>
                                        <p className="text-gray-600 text-sm font-light w-[85%]">You can configure the email addresses that would be used in the sender address field for emails sent via Zoho Payroll.</p>
                                    </div>
                                    <div className="w-full flex space-x-5">
                                        <div className="flex items-center justify-center">
                                            <div className="w-14 h-14 rounded-full bg-[#EEF7FF] flex items-center justify-center">
                                                <EnvelopeSimple className="text-2xl text-sky-400" />
                                            </div>
                                        </div>
                                        <div className="flex flex-col space-y-2">
                                            <h1 className="block text-base font-light">Email address of Zoho Payroll</h1>
                                            <p className="text-gray-600 text-sm font-light">message-service@mail.zohopayroll.com</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="w-full flex items-center justify-start p-5 mt-5 bg-[#EEF7FF] rounded-md">
                                <div className="flex space-x-3 items-start justify-center">
                                    <Info className="text-4xl text-sky-400 pb-3" />
                                    <p>Your primary contact's email address belongs to a public domain. So, emails will be sent from <span className="font-medium">message-service@mail.zohopayroll.com</span> to prevent them from landing in the Spam folder. If you still want to send emails using the public domain, <span className="text-blue-500">Change Setting</span></p>
                                </div>
                            </div>
                            <div className="w-full h-[1px] bg-gray-300 my-5"></div>
                            <div className="w-full flex items-center justify-start space-x-2 text-blue-500">
                                <h1>Configure Sender Email Preferences </h1>
                                <ArrowRight className="text-base" />
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="w-[80%] flex items-center justify-between pt-5 border-t-[1px]">
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-blue-500 text-white py-2 px-6 rounded hover:bg-blue-600 transition"
                        >
                            {loading ? (
                                <div className="h-4 w-4 flex items-center justify-center">
                                    <LoadingIcon color="white" />
                                </div>
                            ) : (
                                "Save"
                            )}
                        </button>
                        <p className="text-blue-500 text-sm">* indicates mandatory fields</p>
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
        </div>
    );
}

export default OrganisationProfile;