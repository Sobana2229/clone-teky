import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { formStepAddEmployees } from "../../../../../data/dummy";
import BasicDetails from "../../../component/formAddEmployees/basicDetails";
import SalaryDetails from "../../../component/formAddEmployees/salaryDetails";
import PersonalDetails from "../../../component/formAddEmployees/personalDetails";
import PaymentInformations from "../../../component/formAddEmployees/paymentInformations";
import employeeStoreManagements from "../../../../store/tdPayroll/employee";
import { useEffect } from "react";

function FormEmployees() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [tempUuid, setTempUuid] = useState(null);
    const { findOneEmployee, tempDataNewEmployee } = employeeStoreManagements();
    useEffect(() => {
        if(tempUuid){
            const access_token = localStorage.getItem("accessToken");
            findOneEmployee(access_token, 
                tempUuid
                // "0553e01d-9178-4bf2-b415-8689e34c7def" // dev
            )
        }
    }, [tempUuid]);
    const submitFormSalaryDetails = () => {
        try {
            setStep(3)
        } catch (error) {
            console.log(error);
        }
    }

    const submitFormPaymentInformations = () => {
        try {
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
        <div className="w-full p-10 bg-gray-td-200">
            <div className="w-full bg-white rounded-xl overflow-hidden overflow-y-auto">
                <h1 className="w-full text-center text-xl font-bold py-10">
                    {tempDataNewEmployee ? `${tempDataNewEmployee?.firstName} ${tempDataNewEmployee?.middleName} ${tempDataNewEmployee?.lastName}` : "Add Employee"}
                </h1>
                <div className="flex w-full items-center justify-center space-x-2 border-b pb-10">
                    {formStepAddEmployees.map((el, idx) =>{
                        return (
                            <React.Fragment key={idx}>
                                <button onClick={() => setStep(idx + 1)} className="flex items-center justify-center flex-col space-y-2">
                                    <div className={`h-10 w-10 rounded-full border flex items-center justify-center font-bold ${tempDataNewEmployee?.stepComplated == idx + 1 && "bg-blue-td-500 text-white"}`}>
                                        {tempDataNewEmployee?.stepComplated == idx + 1 ? "✓" : idx + 1}
                                    </div>
                                    <h1 className="text-center w-full">{el}</h1>
                                </button>
                                {/*  */}
                                {idx !== formStepAddEmployees.length - 1 && <div className={`w-20 h-[1px] ${tempDataNewEmployee?.stepComplated == idx + 1 ? "bg-blue-td-500" : "bg-gray-td-300"} mb-[2%]`}></div>}
                            </React.Fragment>
                        )
                    })}
                </div>
                {step === 1 && (<BasicDetails cancel={cancelForm} setStep={setStep} step={step} setTempUuid={setTempUuid} />)}
                {step === 2 && (<SalaryDetails submit={submitFormSalaryDetails} cancel={cancelForm} setStep={setStep} step={step} uuid={tempUuid} isAdding={true} />)}
                {step === 3 && (<PersonalDetails cancel={cancelForm} setStep={setStep} step={step} uuid={tempUuid} />)}
                {step === 4 && (<PaymentInformations submit={submitFormPaymentInformations} cancel={cancelForm} setStep={setStep} step={step} />)}
            </div>
        </div>
      </div>
    );
}

export default FormEmployees;
  