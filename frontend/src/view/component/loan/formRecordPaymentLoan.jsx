import { useEffect, useState } from "react";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import ButtonReusable from "../buttonReusable";
import { toast } from "react-toastify";
import { CustomToast } from "../customToast";
import ReuseableInput from "../reuseableInput";
import { loanPaymentModeList } from "../../../../data/dummy";

function FormRecordPaymentLoan({setShowModal, data}) {
    // **FormData**
    const [formData, setFormData] = useState({
        repaymentAmount: "",
        repaymentDate: "",
        paymentMode: "",
        remarks: ""
    });

    // **OnChange Handler**
    const handleInputChange = (field, value) => {
        if (field && typeof field === 'object' && field.target) {
            const { name, value: targetValue } = field.target;
            setFormData(prev => ({
                ...prev,
                [name]: targetValue
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    // **Handle Submit - Log FormData**
    const handleSubmit = () => {
        console.log("FormData:", formData);
    };

    return (
        <div className="w-full h-full flex-col flex items-start justify-start relative space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between w-full p-4 border-b">
                <h2 className="text-lg text-gray-td-400 font-semibold">Record Repayment</h2>
                <button
                    onClick={() => setShowModal(false)}
                    className="h-5 w-5 -mt-1 text-gray-td-400 border-2 border-gray-td-400 rounded-full font-bold text-xs flex items-center justify-center"
                >
                    ✕
                </button>
            </div>
            <div className="w-full pb-5">
                <div className="w-full px-5">
                    <div className="grid grid-cols-2 items-center justify-center">
                        <h1>Repayment Amount</h1>
                        <ReuseableInput
                            id="repaymentAmount"
                            name="repaymentAmount"
                            isDollar={true}
                            value={formData.repaymentAmount}
                            onChange={(e) => handleInputChange('repaymentAmount', e.target.value)}
                            placeholder="Enter repayment amount"
                            isFocusRing={false}
                            isBorderLeft={true}
                            type="number"
                            borderColor="red-td-500"
                        />
                    </div>
                </div>
                <div className="w-full p-5">
                    <div className="grid grid-cols-2 items-center justify-center">
                        <h1>Repayment Date</h1>
                        <ReuseableInput
                            placeholder="Select date"
                            id="repaymentDate"
                            name="repaymentDate"
                            type="date"
                            value={formData.repaymentDate}
                            onChange={(e) => handleInputChange('repaymentDate', e.target.value)}
                            isFocusRing={false}
                            isBorderLeft={true}
                            borderColor={"red-td-500"}
                        />
                    </div>
                </div>
                <div className="w-full p-5">
                    <div className="grid grid-cols-2 items-center justify-center">
                        <h1>Payment Mode</h1>
                        <ReuseableInput
                            id="paymentMode"
                            name="paymentMode"
                            value={formData.paymentMode}
                            onChange={(e) => handleInputChange('paymentMode', e.target.value)}
                            as="select"
                            isFocusRing={false}
                            isBorderLeft={true}
                            borderColor={"red-td-500"}
                        >
                            <option value="">Select Payment Mode</option>
                            {loanPaymentModeList?.map((el, idx) => (
                                <option value={el.value} key={el.value}>{el.label}</option>
                            ))}
                        </ReuseableInput>
                    </div>
                </div>
                <div className="w-full p-5">
                    <div className="grid grid-cols-2 items-center justify-center">
                        <h1>Remaining Amount</h1>
                        <h1>
                            {new Intl.NumberFormat("en-US", {
                                style: "currency",
                                currency: "USD",
                            }).format(data?.loanAmount - data?.amountRepaid ?? 0)}
                        </h1>
                    </div>
                </div>
                <div className="w-full flex items-center justify-between space-x-2 pt-5 border-t px-5">
                    <div className="flex items-start justify-start space-x-2">
                        <ButtonReusable title={"save"} action={handleSubmit} />
                        <ButtonReusable title={"cancel"} action={() => setShowModal(false)} isBLue={false} />
                    </div>
                    <div className="flex items-center">
                        <span className="text-sm text-red-500">* indicates mandatory fields</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default FormRecordPaymentLoan;