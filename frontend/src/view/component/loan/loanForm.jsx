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

function LoanForm({setShowForm}) {
    const { getLoan, loanNameOptions, createLoans } = loanStoreManagements();
    const { getEmployeeOverview, dataEmployeesOptions } = employeeStoreManagements();
    const [formData, setFormData] = useState({
        loanNameUuid: "",
        employeeUuid: "", 
        loanAmount: "",
        payslipName: "",
        disbursementDate: "",
        reason: "",
        exemptFromPerquisite: false,
        perquisiteRate: "0",
        deductionStartDate: "",
        instalmentAmount: ""
    });
    const [modalLoans, setModalLoans] = useState(false);
    const [isLoanAdvance, setIsLoanAdvance] = useState(false);

    useEffect(() => {
        if(loanNameOptions?.length == 0){
            const access_token = localStorage.getItem("accessToken");
            getLoan(access_token, "option");
        }
    }, []);

    useEffect(() => {
        if (!dataEmployeesOptions) {
            const access_token = localStorage.getItem("accessToken");
            getEmployeeOverview(access_token, "employeeOptions");
        }
    }, []);

    useEffect(() => {
        const findLoan = loanNameOptions.find(loan => loan.value == formData?.loanNameUuid);
        if(findLoan?.label == 'Salary Advance'){
            setIsLoanAdvance(true);
        } else {
            setIsLoanAdvance(false);
        }
    }, [formData?.loanNameUuid]);

    const handleInputChange = (field, value) => {
        if (field && typeof field === 'object' && field.target) {
            const { name, value: eTargetValue } = field.target;
            setFormData(prev => ({
                ...prev,
                [name]: eTargetValue
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };


    const handleLoanSelect = async (selectedOption) => {
        if(selectedOption.value == "create-new-data"){
            setModalLoans(!modalLoans);
        }else{
            setFormData(prev => ({
                ...prev,
                loanNameUuid: selectedOption.value,
                perquisiteRate: selectedOption.perquisiteRate
            }));
        }
    };

    const handleEmployeeSelect = async (selectedOption) => {
        setFormData(prev => ({
            ...prev,
            employeeUuid: selectedOption.value,
        }));
    };

    const handleSubmit = async () => {
        const payload = {
            ...formData,
            paidOffInstalment: formData.loanAmount && formData.instalmentAmount && parseFloat(formData.instalmentAmount) > 0 ? 
                                    Math.ceil(parseFloat(formData.loanAmount) / parseFloat(formData.instalmentAmount)) : 1
        }
        const access_token = localStorage.getItem("accessToken");
        const response = await createLoans(payload, access_token, "loans");
        if (response) {
            const params = {
                limit: 10, 
                page: 1,
            };
            const access_token = localStorage.getItem("accessToken");
            await getLoan(access_token, "loan", params);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            });
            handleCancel();
        }
    };

    const handleCancel = () => {
        setFormData({
            loanNameUuid: "",
            employeeUuid: "", 
            loanAmount: "",
            payslipName: "",
            disbursementDate: "",
            reason: "",
            exemptFromPerquisite: false,
            perquisiteRate: "0",
            deductionStartDate: "",
            instalmentAmount: ""
        });
        setShowForm();
    };

    return (
        <div className="w-full h-full overflow-y-scroll flex-col flex items-start justify-start">
            <HeaderReusable title="Create Loan" />
            
            <div className="w-full p-6 items-start justify-start bg-white">
                <div className="w-1/2 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Loan Name */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Earning Type
                            </label>
                            <Select
                                options={loanNameOptions}
                                onChange={handleLoanSelect}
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
                                    onCreateNew={() => setModalLoans(true)}
                                    createNewLabel="New Designation"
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
                            <p className="text-sm text-gray-500">Perquisite Rate: {formData?.perquisiteRate} %</p>
                        </div>
                        {/* payslip name */}
                        <ReuseableInput
                            label="Payslip Name"
                            id="payslipName"
                            name="payslipName"
                            placeholder="Payslip Name..."
                            value={formData.payslipName}
                            onChange={handleInputChange}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Employee Name */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Employee Name<span className="text-red-500">*</span>
                            </label>
                            <Select
                                options={dataEmployeesOptions}
                                onChange={handleEmployeeSelect}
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
                                    onCreateNew={() => setModalLoans(true)}
                                    createNewLabel="New Designation"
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

                        {/* Loan Amount */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                {isLoanAdvance ? "Advance" : "Loan"} Amount<span className="text-red-500">*</span>
                                <span className="ml-1 text-gray-400 cursor-help" title="Enter loan amount in rupiah">ⓘ</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                                <input
                                    type="number"
                                    className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="0"
                                    value={formData.loanAmount}
                                    onChange={(e) => handleInputChange('loanAmount', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Disbursement Date */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Disbursement Date<span className="text-red-500">*</span>
                        </label>
                        <input
                            type="date"
                            className="w-full md:w-1/2 px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            value={formData.disbursementDate}
                            onChange={(e) => handleInputChange('disbursementDate', e.target.value)}
                        />
                    </div>

                    {/* Reason */}
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Reason<span className="text-red-500">*</span>
                        </label>
                        <textarea
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                            rows={2}
                            placeholder="Enter reason for loan"
                            value={formData.reason}
                            onChange={(e) => handleInputChange('reason', e.target.value)}
                        />
                    </div>

                    {/* Exempt Checkbox */}
                    <div className="space-y-3">
                        <div className="flex items-start space-x-3">
                            <input
                                type="checkbox"
                                id="exemptPerquisite"
                                className="mt-1 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                                checked={formData.exemptFromPerquisite}
                                onChange={(e) => handleInputChange('exemptFromPerquisite', e.target.checked)}
                            />
                            <div>
                                <label htmlFor="exemptPerquisite" className="text-sm font-medium text-gray-700 cursor-pointer">
                                    Exempt this loan from perquisite calculation
                                </label>
                                <p className="text-xs text-gray-500 mt-1">
                                    According to Rule 3(A), employees availing medical loan or any loan below $20,000 can be exempted from perquisite calculation.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 pt-6 border-t">
                        <h3 className="text-lg font-medium text-gray-900">Repayments</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Deduction Start Date */}
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Deduction Start Date
                                    <span className="text-red-500">*</span>
                                    <span className="ml-1 text-gray-400 cursor-help" title="Enter EMI deduction start date">ⓘ</span>
                                </label>
                                <input
                                    type="date"
                                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="DD/MM/YYYY"
                                    value={formData.deductionStartDate}
                                    onChange={(e) => handleInputChange('deductionStartDate', e.target.value)}
                                />
                            </div>

                            {/* Instalment Amount */}
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Instalment Amount<span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                                    <input
                                        type="number"
                                        className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="0"
                                        value={formData.instalmentAmount}
                                        onChange={(e) => handleInputChange('instalmentAmount', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Loan Information */}
                        {formData?.loanAmount && formData?.instalmentAmount && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <div className="flex items-start">
                                    <div className="flex-shrink-0">
                                        <svg className="w-5 h-5 text-blue-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div className="ml-3">
                                        <p className="text-sm text-blue-800">
                                            This loan will be fully paid off in {
                                                formData.loanAmount && formData.instalmentAmount && parseFloat(formData.instalmentAmount) > 0 ? 
                                                    Math.ceil(parseFloat(formData.loanAmount) / parseFloat(formData.instalmentAmount)) : 1
                                            } instalments.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between pt-6 border-t">
                        <div className="flex space-x-4">
                            <button
                                onClick={handleSubmit}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                            >
                                Save
                            </button>
                            <button
                                onClick={handleCancel}
                                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                        <p className="text-sm text-gray-500">
                            <span className="text-red-500">* indicates mandatory fields</span>
                        </p>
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
                    titleForm="Loan Name"
                />
            </Modal>
        </div>
    );
}

export default LoanForm;