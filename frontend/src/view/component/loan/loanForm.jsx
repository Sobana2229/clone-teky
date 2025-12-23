import { useEffect, useState } from "react";
import HeaderReusable from "../setting/headerReusable";
import { toast } from "react-toastify";
import Select from "react-select";
import Modal from "react-modal";
import CustomOption from "../customOption";
import FormModal from "../formModal";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import employeeStoreManagements from "../../../store/tdPayroll/employee";
import ReuseableInput from "../reuseableInput";
import ButtonReusable from "../buttonReusable";
import dayjs from "dayjs";
import { CalendarDots, WalletIcon } from "@phosphor-icons/react";
import { employeeLoanEarning } from "../../../../data/dummy";
import { CustomToast } from "../customToast";
import CustomDatePicker from "../../../CustomDatePicker"; // Add this import
function LoanForm({ setShowForm, isAdvance = false, setSelectedLoanData, data, isUpdate, setIsUpdate, setShowDetail}) {
    const { getLoan, loanNameOptions, createLoans, updateLoans, loading } = loanStoreManagements();
    const { getEmployeeOverview, dataEmployeesOptions } = employeeStoreManagements();
    
    const [formData, setFormData] = useState({
        loanNameUuid: "",
        employeeUuid: "", 
        loanAmount: "",
        isSalaryAdvance: isAdvance,
        disbursementDate: "" ,
        reason: "",
        exemptFromPerquisite: false,
        perquisiteRate: null,
        deductionStartDate: "",
        instalmentAmount: ""
    });
    const [modalLoans, setModalLoans] = useState(false);
    const [isLoanAdvance, setIsLoanAdvance] = useState(isAdvance);
    const [invalidFields, setInvalidFields] = useState([]);
    const [showCancelConfirmation, setShowCancelConfirmation] = useState(false); // Track invalid fields
const StyledSelect = (props) => {
    const customClassNames = {
        control: () => "!rounded-lg !bg-white !shadow-none !min-h-[44px]",
        valueContainer: () => "!px-3 !py-2",
        placeholder: () => "!whitespace-nowrap !text-sm !text-gray-400",
        singleValue: () => "!whitespace-nowrap !text-sm !text-gray-900",
        indicatorsContainer: () => "!px-2",
        indicatorSeparator: () => "!hidden",
        menu: () => "!rounded-lg !mt-2 !border-0 !shadow-lg !overflow-hidden",
        menuList: () => "!rounded-lg !py-0 !max-h-60",
        ...props.classNames,
    };

    const customStyles = {
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        menu: (base) => ({
            ...base,
            marginTop: '8px',
            boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.1)',
            border: 'none',
            borderRadius: '8px',
            overflow: 'hidden',
        }),
        menuList: (base) => ({
            ...base,
            padding: '0',
            maxHeight: '240px',
            overflowY: 'auto',
            '::-webkit-scrollbar': {
                width: '8px',
            },
            '::-webkit-scrollbar-track': {
                background: 'transparent',
            },
            '::-webkit-scrollbar-thumb': {
                background: '#9CA3AF',
                borderRadius: '100px',
            },
            '::-webkit-scrollbar-thumb:hover': {
                background: '#6B7280',
            },
        }),
        placeholder: (base) => ({
            ...base,
            color: '#9CA3AF',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
        }),
        singleValue: (base) => ({
            ...base,
            color: '#1C1C1C',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
        }),
        option: (base, state) => ({
            ...base,
            fontSize: '14px',
            lineHeight: '20px',
            fontFamily: 'Inter, sans-serif',
            fontWeight: '400',
            backgroundColor: (state.isSelected || state.isFocused) ? '#F3F4F6' : '#FFFFFF',
            color: '#1C1C1C',
            borderLeft: (state.isSelected || state.isFocused) ? '5px solid #1C1C1C' : 'none',
            paddingLeft: (state.isSelected || state.isFocused) ? '15px' : '20px',
            paddingRight: '20px',
            paddingTop: '12px',
            paddingBottom: '12px',
            cursor: 'pointer',
            transition: 'all 0.1s ease',
            ':active': {
                backgroundColor: '#F3F4F6',
            }
        }),
        dropdownIndicator: (base, state) => ({
            ...base,
            transition: 'all 0.2s ease',
            transform: state.selectProps.menuIsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
        }),
        control: (base, state) => ({
            ...base,
            minHeight: '44px',
            boxShadow: 'none',
            borderColor: '#d1d5db',
            backgroundColor: '#ffffff',
            ':hover': {
                borderColor: '#d1d5db',
            }
        }),
        ...props.styles,
    };

    return (
        <Select
            {...props}
            classNames={customClassNames}
            styles={customStyles}
            menuPortalTarget={document.body}
            components={{
                IndicatorSeparator: () => null,
                ...props.components
            }}
        />
    );
};
    useEffect(() => {
        if (isUpdate && data) {
            setFormData({
                loanNameUuid: data.loanNameUuid || "",
                employeeUuid: data.employeeUuid || "", 
                loanAmount: data.loanAmount || "",
                isSalaryAdvance: data.isSalaryAdvance || isAdvance,
                disbursementDate: data.disbursementDate ? dayjs(data.disbursementDate).format('YYYY-MM-DD') : "",
                reason: data.reason || "",
                exemptFromPerquisite: data.exemptFromPerquisite || false,
                perquisiteRate: data.perquisiteRate || null,
                deductionStartDate: data.deductionStartDate ? dayjs(data.deductionStartDate).format('YYYY-MM-DD') : "",
                instalmentAmount: data.instalmentAmount || ""
            });
            
            setIsLoanAdvance(data.isSalaryAdvance || isAdvance);
        }
    }, [isUpdate, data, isAdvance]);

    useEffect(() => {
        if (!isUpdate) {
            setIsLoanAdvance(isAdvance);
            setFormData(prev => ({
                ...prev,
                isSalaryAdvance: isAdvance
            }));
        }
    }, [isAdvance, isUpdate]);

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        const params = {
            loanType: isAdvance || isLoanAdvance ? "advance-salary" : "loans"
        }
        getLoan(access_token, "option", params);
    }, [isAdvance, isLoanAdvance]);

    useEffect(() => {
        if (!dataEmployeesOptions) {
            const access_token = localStorage.getItem("accessToken");
            getEmployeeOverview(access_token, "employeeOptions");
        }
    }, []);

    useEffect(() => {
        if (isUpdate) return;
        
        const findLoan = loanNameOptions.find(loan => loan.value == formData?.loanNameUuid);
        if(findLoan?.label == 'Salary Advance'){
            setIsLoanAdvance(true);
            setFormData(prev => ({
                ...prev,
                isSalaryAdvance: true
            }));
        } else if (!isAdvance) {
            setIsLoanAdvance(false);
            setFormData(prev => ({
                ...prev,
                isSalaryAdvance: false
            }));
        }
    }, [formData?.loanNameUuid, isAdvance, isUpdate]);

    const handleInputChange = (field, value) => {
        if (field && typeof field === 'object' && field.target) {
            const { name, value: eTargetValue } = field.target;
            setFormData(prev => ({
                ...prev,
                [name]: eTargetValue
            }));
            // Remove field from invalid list when user starts typing
            setInvalidFields(prev => prev.filter(f => f !== name));
        } else {
            setFormData(prev => ({
                ...prev,
                [field]: value
            }));
            // Remove field from invalid list when user starts typing
            setInvalidFields(prev => prev.filter(f => f !== field));
        }
    };

    const handleLoanSelect = async (selectedOption) => {
        if(selectedOption.value == "create-new-data"){
            setModalLoans(!modalLoans);
        }else{
            setFormData(prev => ({
                ...prev,
                loanNameUuid: selectedOption.value,
                perquisiteRate: selectedOption.perquisiteRate || null
            }));
            // Remove field from invalid list
            setInvalidFields(prev => prev.filter(f => f !== 'loanNameUuid'));
        }
    };

    const handleEmployeeSelect = async (selectedOption) => {
        setFormData(prev => ({
            ...prev,
            employeeUuid: selectedOption.value,
        }));
        // Remove field from invalid list
        setInvalidFields(prev => prev.filter(f => f !== 'employeeUuid'));
    };

    // Validation function
    const validateForm = () => {
        const currentIsAdvance = isAdvance || isLoanAdvance;
        const loanLabel = currentIsAdvance ? "Advance Salary" : "Loan";

        // Sequential validation
        if (!formData.loanNameUuid) {
            setInvalidFields(['loanNameUuid']);
            toast(<CustomToast 
                message={`${loanLabel} Name is required`}
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        if (!formData.employeeUuid) {
            setInvalidFields(['employeeUuid']);
            toast(<CustomToast 
                message="Employee Name is required"
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        if (!formData.loanAmount || formData.loanAmount === '') {
            setInvalidFields(['loanAmount']);
            toast(<CustomToast 
                message={`${loanLabel} Amount is required`}
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        if (parseFloat(formData.loanAmount) <= 0) {
            setInvalidFields(['loanAmount']);
            toast(<CustomToast 
                message={`${loanLabel} Amount must be greater than 0`}
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        if (!formData.disbursementDate) {
            setInvalidFields(['disbursementDate']);
            toast(<CustomToast 
                message="Disbursement Date is required"
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        if (!formData.reason || formData.reason.trim() === '') {
            setInvalidFields(['reason']);
            toast(<CustomToast 
                message="Reason is required"
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        if (!formData.deductionStartDate) {
            setInvalidFields(['deductionStartDate']);
            toast(<CustomToast 
                message="Deduction Start Date is required"
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        if (!formData.instalmentAmount || formData.instalmentAmount === '') {
            setInvalidFields(['instalmentAmount']);
            toast(<CustomToast 
                message="Instalment Amount is required"
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        if (parseFloat(formData.instalmentAmount) <= 0) {
            setInvalidFields(['instalmentAmount']);
            toast(<CustomToast 
                message="Instalment Amount must be greater than 0"
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        if (parseFloat(formData.instalmentAmount) > parseFloat(formData.loanAmount)) {
            setInvalidFields(['instalmentAmount']);
            toast(<CustomToast 
                message={`Instalment Amount cannot be greater than ${loanLabel} Amount`}
                status={"warning"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            return false;
        }

        return true;
    };

    const handleSubmit = async () => {
        // Validate form before submission
        if (!validateForm()) {
            return;
        }

        const payload = {
            ...formData,
            isSalaryAdvance: isAdvance || isLoanAdvance,
            paidOffInstalment: formData.loanAmount && formData.instalmentAmount && parseFloat(formData.instalmentAmount) > 0 ? 
                                Math.ceil(parseFloat(formData.loanAmount) / parseFloat(formData.instalmentAmount)) : 1
        };

        const access_token = localStorage.getItem("accessToken");
        let response;

        if (isUpdate && data?.uuid) {
            response = await updateLoans(payload, access_token, "loans", data.uuid);
        } else {
            response = await createLoans(payload, access_token, "loans");
        }

        if (response) {
            const params = {
                limit: 10, 
                page: 1,
            };
            const access_token = localStorage.getItem("accessToken");
            await getLoan(access_token, "loan", params);
            await getLoan(access_token, "card-loan");
            
            const currentIsAdvance = isAdvance || isLoanAdvance;
            const loanLabel = currentIsAdvance ? "Advance Salary" : "Loan";
            
            toast(<CustomToast 
                message={isUpdate ? `${loanLabel} updated successfully!` : response} 
                status={"success"} 
            />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });
            if(isUpdate){
                setShowDetail(true);
            }else{
                handleCancel();
                setSelectedLoanData(null);
            }
        }
    };

const handleCancelClick = () => {
    // Show confirmation popup
    setShowCancelConfirmation(true);
};

const handleDiscardConfirm = () => {
    // User clicked "Discard" - go back to list
    setFormData({
        loanNameUuid: "",
        employeeUuid: "", 
        loanAmount: "",
        isSalaryAdvance: isAdvance,
        disbursementDate: "",
        reason: "",
        exemptFromPerquisite: false,
        perquisiteRate: null,
        deductionStartDate: "",
        instalmentAmount: ""
    });
    setInvalidFields([]);
    if (setIsUpdate) {
        setIsUpdate(false);
    }
    // REMOVED: if (setSelectedLoanData) { setSelectedLoanData(null); }
    setShowCancelConfirmation(false);
    setShowForm(); // Goes back to LoanList only
};

const handleKeepEditing = () => {
    // User clicked "Keep" - stay on form
    setShowCancelConfirmation(false);
};

    const getSelectedLoanName = () => {
        if (!formData.loanNameUuid) return null;
        return loanNameOptions.find(option => option.value === formData.loanNameUuid);
    };

    const getSelectedEmployee = () => {
        if (!formData.employeeUuid) return null;
        return dataEmployeesOptions?.find(option => option.value === formData.employeeUuid);
    };

    // Helper function to check if field is invalid
    const isFieldInvalid = (fieldName) => {
        return invalidFields.includes(fieldName);
    };

    const currentIsAdvance = isAdvance || isLoanAdvance;
    const loanLabel = currentIsAdvance ? "Advance Salary" : "Loan";
    const loanLabelLowercase = currentIsAdvance ? "advance salary" : "loan";

    return (
        <div className="w-full h-full overflow-y-auto flex-col flex items-start justify-start bg-white rounded-xl">
           <HeaderReusable 
    title={isUpdate ? `Edit ${loanLabel}` : `Create ${loanLabel}`} 
    handleCancel={handleCancelClick} 
/>
            
            <div className="w-full p-6 items-start justify-start">                
                <div className="overflow-y-auto custom-scrollbar h-[680px] space-y-10 pb-10">
                    <div className="w-1/2 space-y-6">
                        <div className="grid grid-cols-1 gap-6">
                             {/* Loan Name */}
                             <div className="space-y-2">
                                
<div className="grid grid-cols-1 gap-6">
    {/* Loan Name */}
    {/* Loan Name */}
<div className="space-y-2">
    <label className="block text-sm font-medium text-gray-700">
        {loanLabel} Name
    </label>
    <StyledSelect
        options={loanNameOptions}
        value={getSelectedLoanName()}
        onChange={handleLoanSelect}
        placeholder={`Select ${loanLabel} Name`}
        className={isFieldInvalid('loanNameUuid') ? 'animate-pulse' : ''}
        styles={{
            control: (base, state) => ({
                ...base,
                minHeight: '44px',
                borderLeftWidth: '6px',
                borderLeftColor: isFieldInvalid('loanNameUuid') ? "#DC2626" : (isUpdate ? "#1C1C1C" : "#DC2626"),
                borderRadius: '6px',
                borderColor: isFieldInvalid('loanNameUuid') ? '#DC2626' : '#d1d5db',
                borderWidth: isFieldInvalid('loanNameUuid') ? '2px' : '1px',
                boxShadow: 'none',
                '&:hover': {
                    borderColor: isFieldInvalid('loanNameUuid') ? '#DC2626' : '#d1d5db',
                    borderLeftColor: isFieldInvalid('loanNameUuid') ? "#DC2626" : (isUpdate ? "#1C1C1C" : "#DC2626"),
                }
            }),
            option: (base, state) => ({
                ...base,
                fontSize: '14px',
                backgroundColor: (state.isSelected || state.isFocused) ? '#F3F4F6' : '#FFFFFF',
                color: '#1C1C1C',
                borderLeft: (state.isSelected || state.isFocused) ? '5px solid #1C1C1C' : 'none',
                paddingLeft: (state.isSelected || state.isFocused) ? '15px' : '20px',
                paddingRight: '20px',
                paddingTop: '12px',
                paddingBottom: '12px',
                cursor: 'pointer',
            }),
        }}
        components={{ 
            Option: (optionProps) => {
                // Handle "create new" option differently
                if (optionProps.data.value === "create-new-data") {
                    return (
                        <div className="border-t sticky" >
                        <CustomOption 
                            props={optionProps} 
                            onCreateNew={() => setModalLoans(true)}
                            createNewLabel={`New ${loanLabel}`}
                        />
                        </div>
                    );
                }
                
                // Use default rendering for normal options
                const { innerRef, innerProps, data, isFocused, isSelected } = optionProps;
                return (
                    <div
                        ref={innerRef}
                        {...innerProps}
                        style={{
                            fontSize: '14px',
                            backgroundColor: (isSelected || isFocused) ? '#F3F4F6' : '#FFFFFF',
                            color: '#1C1C1C',
                            borderLeft: (isSelected || isFocused) ? '5px solid #1C1C1C' : 'none',
                            paddingLeft: (isSelected || isFocused) ? '15px' : '20px',
                            paddingRight: '20px',
                            paddingTop: '12px',
                            paddingBottom: '12px',
                            cursor: 'pointer',
                        }}
                    >
                        {data.label}
                    </div>
                );
            }
        }}
        filterOption={(option, rawInput) => {
            if (option.value === "create-new-data") return true;
            if (!option.label || typeof option.label !== 'string') return false;
            return option.label.toLowerCase().includes(rawInput.toLowerCase());
        }}
    />
</div>
</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            {/* Employee Name */}
                            <div className="space-y-2">
                                
                              <div className="grid grid-cols-1 gap-6">
    {/* Employee Name */}
    <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
            Employee Name
        </label>
        <StyledSelect
            options={dataEmployeesOptions}
            value={getSelectedEmployee()}
            onChange={handleEmployeeSelect}
            placeholder="Select Employee Name"
            className={isFieldInvalid('employeeUuid') ? 'animate-pulse' : ''}
            styles={{
                control: (base, state) => ({
                    ...base,
                    minHeight: '44px',
                    borderLeftWidth: '6px',
                    borderLeftColor: isFieldInvalid('employeeUuid') ? "#DC2626" : (isUpdate ? "#1C1C1C" : "#DC2626"),
                    borderRadius: '6px',
                    borderColor: isFieldInvalid('employeeUuid') ? '#DC2626' : '#d1d5db',
                    borderWidth: isFieldInvalid('employeeUuid') ? '2px' : '1px',
                    boxShadow: 'none',
                    '&:hover': {
                        borderColor: isFieldInvalid('employeeUuid') ? '#DC2626' : '#d1d5db',
                        borderLeftColor: isFieldInvalid('employeeUuid') ? "#DC2626" : (isUpdate ? "#1C1C1C" : "#DC2626"),
                    }
                }),
            }}
            filterOption={(option, rawInput) => {
                if (option.value === "create-new-data") return true;
                if (!option.label || typeof option.label !== 'string') return false;
                return option.label.toLowerCase().includes(rawInput.toLowerCase());
            }}
        />
    </div>

    {/* Loan Amount */}
    
</div>
                            </div>

                            {/* Loan Amount */}
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    {loanLabel} Amount
                                </label>
                                <div className={isFieldInvalid('loanAmount') ? 'animate-pulse' : ''}>
    <ReuseableInput
        id="loanAmount"
        name="loanAmount"
        isDollar={true}
        value={formData.loanAmount}
        onChange={(e) => handleInputChange('loanAmount', e.target.value)}
        placeholder={`Enter ${loanLabel} Amount`}
        isFocusRing={false}
        isBorderLeft={true}
        type="number"
        borderColor={isFieldInvalid('loanAmount') ? "#DC2626" : (isUpdate ? "#1C1C1C" : "#DC2626")}
        isInfo={true}
        style={isFieldInvalid('loanAmount') ? { 
            borderColor: '#DC2626', 
            borderWidth: '2px',
            animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
        } : {}}
    />
</div>
                            </div>
                        </div>

                        {/* Disbursement Date */}
                       {/* Disbursement Date */}
<div className="space-y-2">
    <label className="block text-sm font-medium text-gray-700">
        Disbursement Date
    </label>
    <div className={isFieldInvalid('disbursementDate') ? 'animate-pulse' : ''}>
        <CustomDatePicker
            selected={formData.disbursementDate ? new Date(formData.disbursementDate) : null}
            onChange={(date) => handleInputChange('disbursementDate', dayjs(date).format('YYYY-MM-DD'))}
            placeholder="dd-mm-yyyy"
            isBorderLeft={true}
            borderColor={isFieldInvalid('disbursementDate') ? "#DC2626" : (isUpdate ? "#1C1C1C" : "#DC2626")}
            dateFormat="dd/MM/yyyy"
        />
    </div>
</div>

                        {/* Reason */}
                       <div className={isFieldInvalid('reason') ? 'animate-pulse' : ''}>
    <ReuseableInput
        as="textarea"
        id="reason"
        name="reason"
        value={formData.reason}
        onChange={(e) => handleInputChange('reason', e.target.value)}
        rows={2}
        isFocusRing={false}
        isBorderLeft={true}
        borderColor={isFieldInvalid('reason') ? "#DC2626" : (isUpdate ? "#1C1C1C" : "#DC2626")}
        maxLengthInput={250}
        style={isFieldInvalid('reason') ? { 
            borderColor: '#DC2626', 
            borderWidth: '2px',
            animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
        } : {}}
    />
</div>

                        <div className="space-y-4 pt-6 border-t border-dashed">
                            <h3 className="text-2xl font-normal text-gray-900 mb-5">Repayments</h3>
                            <div className="grid grid-cols-1 gap-6">
                                {/* Deduction Start Date */}
                             {/* Deduction Start Date */}
<div className="space-y-2">
    <label className="block text-sm font-medium text-gray-700">
        Deduction Start Date
        <span className="ml-1 text-gray-400 cursor-help" title="Enter EMI deduction start date">ⓘ</span>
    </label>
    <div className={isFieldInvalid('deductionStartDate') ? 'animate-pulse' : ''}>
        <CustomDatePicker
            selected={formData.deductionStartDate ? new Date(formData.deductionStartDate) : null}
            onChange={(date) => handleInputChange('deductionStartDate', dayjs(date).format('YYYY-MM-DD'))}
            placeholder="dd-mm-yyyy"
            isBorderLeft={true}
            borderColor={isFieldInvalid('deductionStartDate') ? "#DC2626" : (isUpdate ? "#1C1C1C" : "#DC2626")}
            dateFormat="dd/MM/yyyy"
        />
    </div>
</div>

                                {/* Instalment Amount */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Instalment Amount
                                    </label>
                                    <div className={isFieldInvalid('instalmentAmount') ? 'animate-pulse' : ''}>
    <ReuseableInput
        id="instalmentAmount"
        name="instalmentAmount"
        isDollar={true}
        value={formData.instalmentAmount}
        onChange={(e) => handleInputChange('instalmentAmount', e.target.value)}
        placeholder="Enter Instalment Amount"
        isFocusRing={false}
        isBorderLeft={true}
        type="number"
        borderColor={isFieldInvalid('instalmentAmount') ? "#DC2626" : (isUpdate ? "#1C1C1C" : "#DC2626")}
        style={isFieldInvalid('instalmentAmount') ? { 
            borderColor: '#DC2626', 
            borderWidth: '2px',
            animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
        } : {}}
    />
</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Loan Information */}
                    {formData?.loanAmount && formData?.instalmentAmount && (
                        <div className="w-1/2 bg-[#1C1C1C0D] rounded-lg p-2">
                            <div className="flex items-start">
                                <div className="flex-shrink-0 text-[#1C1C1C]">
                                    <CalendarDots size={20} />
                                </div>
                                <div className="ml-3 font-medium text-[#1C1C1C]">
                                    <p className="text-sm">
                                        {`This ${loanLabelLowercase} will be fully paid off in ${
                                            formData.loanAmount && formData.instalmentAmount && parseFloat(formData.instalmentAmount) > 0
                                            ? Math.ceil(parseFloat(formData.loanAmount) / parseFloat(formData.instalmentAmount))
                                            : 1
                                        } instalments. The first deduction for this ${loanLabelLowercase} will be on ${
                                            (formData.deductionStartDate || formData.disbursementDate)
                                            ? dayjs(formData.deductionStartDate || formData.disbursementDate).format("DD/MM/YYYY")
                                            : "Not Set"
                                        }.`}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-6 border-t">
                    <div className="w-1/2 items-center justify-between flex">
                        <div className="flex space-x-4">
                            <ButtonReusable 
                                title={isUpdate ? "Update" : "Save"} 
                                action={handleSubmit} 
                                isLoading={loading} 
                            />
                            {!loading && <ButtonReusable title={"Cancel"} action={handleCancelClick} isBLue={false} />}
                        </div>
                        <div className="flex items-center text-[#DC2626] border-s-4 border-s-[#DC2626] px-2 py-1 rounded-md">
                            indicates mandatory fields
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={modalLoans}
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
                    setShowModal={setModalLoans} 
                    formFor="loanName"
                    titleForm={`${loanLabel} Name`}
                    data={isAdvance || isLoanAdvance ? "advance-salary" : "loans"}
                />
            </Modal>
            {/* Cancel Confirmation Modal */}
<Modal
    isOpen={showCancelConfirmation}
    contentLabel="Confirmation Modal"
    ariaHideApp={false}
    style={{
        overlay: {
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        },
        content: {
            position: 'relative',
            width: '420px',
            height: 'auto',
            background: '#FFFFFF',
            borderRadius: '10px',
            border: 'none',
            padding: 0,
            inset: 'auto',
        },
    }}>
    <div className="w-full flex flex-col items-center justify-center relative">
        {/* Close button */}
        <button
            onClick={handleKeepEditing}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10"
        >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
        </button>

        {/* Content Area */}
        <div className="w-full px-8 py-10">
            {/* Icon */}
            <div className="w-20 h-20 bg-[rgba(28,28,28,0.05)] rounded-2xl flex items-center justify-center mx-auto mb-6">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="5" width="18" height="15" rx="2" stroke="rgba(28,28,28,0.6)" strokeWidth="1.5"/>
                    <path d="M3 9H21" stroke="rgba(28,28,28,0.6)" strokeWidth="1.5"/>
                    <path d="M7 1V5M17 1V5" stroke="rgba(28,28,28,0.6)" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
            </div>

            {/* Text Content */}
            <div className="text-center space-y-3 mb-6">
                <h2 className="text-xl font-medium text-[#1C1C1C]">
                    Leave {loanLabel} Creation
                </h2>
                <p className="text-sm text-[rgba(28,28,28,0.6)] px-4">
                    Unsaved changes will be lost. Do you want to discard?
                </p>
            </div>
        </div>

        {/* Buttons Container */}
        <div className="w-full flex">
            {/* Discard Button */}
            <button
                onClick={handleDiscardConfirm}
                className="flex-1 py-4 text-base font-medium text-[#1C1C1C] bg-[rgba(28,28,28,0.05)] hover:bg-[rgba(28,28,28,0.1)] transition-colors rounded-bl-lg border-r border-gray-200"
            >
                Discard
            </button>
            
            {/* Keep Button */}
            <button
                onClick={handleKeepEditing}
                className="flex-1 py-4 text-base font-medium text-[#0066FE] bg-[rgba(0,102,254,0.05)] hover:bg-[rgba(0,102,254,0.1)] transition-colors rounded-br-lg"
            >
                Keep
            </button>
        </div>
    </div>
</Modal>
        </div>
    );
}

export default LoanForm;