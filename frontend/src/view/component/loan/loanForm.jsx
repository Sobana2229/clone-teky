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
import { CalendarDots } from "@phosphor-icons/react";
import { employeeLoanEarning } from "../../../../data/dummy";
import { CustomToast } from "../customToast";

function LoanForm({setShowForm}) {
    const { getLoan, loanNameOptions, createLoans, loading } = loanStoreManagements();
    const { getEmployeeOverview, dataEmployeesOptions } = employeeStoreManagements();
    const [formData, setFormData] = useState({
        loanNameUuid: "",
        employeeUuid: "", 
        loanAmount: "",
        isSalaryAdvance: "",
        disbursementDate: "",
        reason: "",
        exemptFromPerquisite: false,
        perquisiteRate: null,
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
                perquisiteRate: selectedOption.perquisiteRate || null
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
            toast(<CustomToast message={response} status={"success"} />, {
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
            handleCancel();
        }
    };

    const handleCancel = () => {
        setFormData({
            loanNameUuid: "",
            employeeUuid: "", 
            loanAmount: "",
            isSalaryAdvance: "",
            disbursementDate: "",
            reason: "",
            exemptFromPerquisite: false,
            perquisiteRate: null,
            deductionStartDate: "",
            instalmentAmount: ""
        });
        setShowForm();
    };

    return (
        <div className="w-full h-full overflow-y-auto flex-col flex items-start justify-start bg-white rounded-xl">
            <HeaderReusable title="Create Loan" handleCancel={handleCancel} />
            
            <div className="w-full p-6 items-start justify-start bg-white">
                <div className="overflow-y-auto h-[650px] space-y-10 pb-10">
                    <div className="w-1/2 space-y-6">
                        <div className="grid grid-cols-1 gap-6">
                             {/* Loan Name */}
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Loan Name
                                </label>
                                <Select
                                    options={loanNameOptions}
                                    onChange={handleLoanSelect}
                                    className='w-full bg-transparent focus:ring-0 outline-none text-sm'
                                    classNames={{
                                        control: () =>
                                        "!rounded-md !bg-white !h-full",
                                        valueContainer: () => "!px-2 !py-1.5",
                                        indicatorsContainer: () => "!px-1",
                                    }}
                                    styles={{
                                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                        control: (base, state) => ({
                                        ...base,
                                        borderLeftWidth: '6px',
                                        borderLeftColor: '#B91C1C',
                                        borderRadius: '6px',
                                        borderColor: state.isFocused ? '#d1d5db' : '#d1d5db',
                                        boxShadow: 'none',
                                        '&:hover': {
                                            borderColor: '#d1d5db',
                                            borderLeftColor: '#B91C1C',
                                        }
                                        }),
                                    }}
                                    components={{ 
                                        Option: (props) => (
                                        <CustomOption 
                                            props={props} 
                                            onCreateNew={() => setModalLoans(true)}
                                            createNewLabel="New Loan"
                                        />
                                        )
                                    }}
                                    menuPortalTarget={document.body}
                                    filterOption={(option, rawInput) => {
                                        if (option.value === "create-new-data") {
                                        return true;
                                        }
                                        if (!option.label || typeof option.label !== 'string') {
                                        return false;
                                        }
                                        return option.label.toLowerCase().includes(rawInput.toLowerCase());
                                    }}
                                />
                            </div>

                            {/* Earning Type */}
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Earning Type
                                </label>
                                <ReuseableInput
                                    id="isSalaryAdvance"
                                    name="isSalaryAdvance"
                                    value={formData.isSalaryAdvance}
                                    onChange={(e) => handleInputChange('isSalaryAdvance', e.target.value)}
                                    as="select"
                                    isFocusRing={false}
                                    isBorderLeft={true}
                                    borderColor={"red-td-500"}
                                >
                                    <option value="" hidden>Select</option>
                                        {employeeLoanEarning?.map((el, idx) => (
                                    <option key={idx} value={el === "Salary Advance" ? "true" : "false"} className="capitalize">{el}</option>
                                    ))}
                                </ReuseableInput>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            {/* Employee Name */}
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Employee Name<span className="text-red-500">*</span>
                                </label>
                                <Select
                                    options={dataEmployeesOptions}
                                    onChange={handleEmployeeSelect}
                                    className='w-full bg-transparent focus:ring-0 outline-none text-sm'
                                    classNames={{
                                        control: () =>
                                        "!rounded-md !bg-white !h-full",
                                        valueContainer: () => "!px-2 !py-1.5",
                                        indicatorsContainer: () => "!px-1",
                                    }}
                                    styles={{
                                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                                        control: (base, state) => ({
                                        ...base,
                                        borderLeftWidth: '6px',
                                        borderLeftColor: '#B91C1C',
                                        borderRadius: '6px',
                                        borderColor: state.isFocused ? '#d1d5db' : '#d1d5db',
                                        boxShadow: 'none',
                                        '&:hover': {
                                            borderColor: '#d1d5db',
                                            borderLeftColor: '#B91C1C',
                                        }
                                        }),
                                    }}
                                    components={{ 
                                        Option: (props) => (
                                        <CustomOption 
                                            props={props} 
                                            onCreateNew={() => setModalLoans(true)}
                                            createNewLabel="New Loan"
                                        />
                                        )
                                    }}
                                    menuPortalTarget={document.body}
                                    filterOption={(option, rawInput) => {
                                        if (option.value === "create-new-data") {
                                        return true;
                                        }
                                        if (!option.label || typeof option.label !== 'string') {
                                        return false;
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
                                    <ReuseableInput
                                        id="loanAmount"
                                        name="loanAmount"
                                        isDollar={true}
                                        value={formData.loanAmount}
                                        onChange={(e) => handleInputChange('loanAmount', e.target.value)}
                                        placeholder="Enter Loan Amount"
                                        isFocusRing={false}
                                        isBorderLeft={true}
                                        type="number"
                                        borderColor="red-td-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Disbursement Date */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Disbursement Date<span className="text-red-500">*</span>
                            </label>
                            <ReuseableInput
                                id="disbursementDate"
                                name="disbursementDate"
                                value={formData.disbursementDate}
                                onChange={(e) => handleInputChange('disbursementDate', e.target.value)}
                                isFocusRing={false}
                                isBorderLeft={true}
                                type="date"
                                borderColor="red-td-500"
                            />
                        </div>

                        {/* Reason */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Reason<span className="text-red-500">*</span>
                            </label>
                            <ReuseableInput
                                as="textarea"
                                id="reason"
                                name="reason"
                                value={formData.reason}
                                onChange={(e) => handleInputChange('reason', e.target.value)}
                                rows={2}
                                isFocusRing={false}
                                isBorderLeft={true}
                                borderColor="red-td-500"
                            />
                        </div>

                        <div className="space-y-4 pt-6 border-t">
                            <h3 className="text-2xl font-normal text-gray-900 mb-8">Repayments</h3>
                            <div className="grid grid-cols-1 gap-6">
                                {/* Deduction Start Date */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Deduction Start Date
                                        <span className="text-red-500">*</span>
                                        <span className="ml-1 text-gray-400 cursor-help" title="Enter EMI deduction start date">ⓘ</span>
                                    </label>
                                    <ReuseableInput
                                        id="deductionStartDate"
                                        name="deductionStartDate"
                                        value={formData.deductionStartDate}
                                        onChange={(e) => handleInputChange('deductionStartDate', e.target.value)}
                                        isFocusRing={false}
                                        isBorderLeft={true}
                                        type="date"
                                        borderColor="red-td-500"
                                    />
                                </div>

                                {/* Instalment Amount */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Instalment Amount<span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <ReuseableInput
                                            id="instalmentAmount"
                                            name="instalmentAmount"
                                            isDollar={true}
                                            value={formData.instalmentAmount}
                                            onChange={(e) => handleInputChange('instalmentAmount', e.target.value)}
                                            placeholder="Enter Loan Amount"
                                            isFocusRing={false}
                                            isBorderLeft={true}
                                            type="number"
                                            borderColor="red-td-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Loan Information */}
                    {formData?.loanAmount && formData?.instalmentAmount && (
                        <div className="w-[90%] bg-blue-td-50 rounded-lg p-4 mt-5">
                            <div className="flex items-start">
                                <div className="flex-shrink-0 text-blue-td-600">
                                    <CalendarDots size={20} />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm">
                                        {`This loan will be fully paid off in ${
                                            formData.loanAmount && formData.instalmentAmount && parseFloat(formData.instalmentAmount) > 0
                                            ? Math.ceil(parseFloat(formData.loanAmount) / parseFloat(formData.instalmentAmount))
                                            : 1
                                        } instalments. The first deduction for this loan will be on ${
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
                    <div className="flex space-x-4">
                        <ButtonReusable title={"Save"} action={handleSubmit} isLoading={loading} />
                        {!loading && <ButtonReusable title={"Cancel"} action={handleCancel} isBLue={false} />}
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