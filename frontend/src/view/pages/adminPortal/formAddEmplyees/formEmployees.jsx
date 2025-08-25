import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { formStepAddEmployees } from "../../../../../data/dummy";
import BasicDetails from "../../../component/formAddEmployees/basicDetails";
import SalaryDetails from "../../../component/formAddEmployees/salaryDetails";
import PersonalDetails from "../../../component/formAddEmployees/personalDetails";
import PaymentInformations from "../../../component/formAddEmployees/paymentInformations";

function FormEmployees() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [tempUuid, setTempUuid] = useState(null);
    const submitFormSalaryDetails = () => {
        try {
            console.log(formData, "!@>#!@3");
            setStep(3)
        } catch (error) {
            console.log(error);
        }
    }

    const submitFormPersonalDetails = () => {
        try {
            console.log(formData, "!@>#!@3");
            setStep(4)
        } catch (error) {
            console.log(error);
        }
    }

    const submitFormPaymentInformations = () => {
        try {
            console.log(formData, "!@>#!@3");
            navigate("/employees")
        } catch (error) {
            console.log(error);
        }
    }

    const cancelForm = () => {
        try {
            navigate("/employees")
        } catch (error) {
            console.log(error);
        }
    }

    return (
      <div className="w-full h-screen flex flex-col items-center justify-start pt-14">
        <h1>Add Employee</h1>
        <div className="flex w-full items-center justify-center space-x-2 mt-10 border-b pb-10">
            {formStepAddEmployees.map((el, idx) =>{
                return (
                    <React.Fragment key={idx}>
                        <button onClick={() => setStep(idx + 1)} className="flex items-center justify-center flex-col space-y-2">
                            <div className="h-10 w-10 rounded-full border flex items-center justify-center font-bold">
                                {idx + 1}
                            </div>
                            <h1 className="text-center w-full">{el}</h1>
                        </button>
                        {idx !== formStepAddEmployees.length - 1 && <div className="w-20 h-[1px] bg-gray-300 mb-[2%]"></div>}
                    </React.Fragment>
                )
            })}
        </div>
        {step === 1 && (<BasicDetails cancel={cancelForm} setStep={setStep} step={step} setTempUuid={setTempUuid} />)}
        {step === 2 && (<SalaryDetails submit={submitFormSalaryDetails} cancel={cancelForm} setStep={setStep} step={step} />)}
        {step === 3 && (<PersonalDetails cancel={cancelForm} setStep={setStep} step={step} uuid={tempUuid} />)}
        {step === 4 && (<PaymentInformations submit={submitFormPaymentInformations} cancel={cancelForm} setStep={setStep} step={step} />)}
      </div>
    );
}

export default FormEmployees;
  