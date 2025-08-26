import { useState } from "react";
import { tabsSalaryComponents } from "../../../../../data/dummy";
import SalaryComponentsDisplayTable from "../../../component/setting/salaryComponents/salaryComponentsDisplayTable";
import FormEarningSalaryComponents from "../../../component/setting/salaryComponents/formEarningSalaryComponents";
import FormReimbursementSalaryComponents from "../../../component/setting/salaryComponents/formReimbursementSalaryComponents";

function SalaryComponents() {
    const [showForm, setShowForm] = useState("");
    return (
        <>
            {!showForm ? (
                <SalaryComponentsDisplayTable setShowForm={setShowForm} showForm={showForm} />
            ) : showForm === "Earnings" ? (
                <FormEarningSalaryComponents setShowForm={setShowForm} showForm={showForm} />
            ): showForm === "Reimbursements" ? (
                <FormReimbursementSalaryComponents setShowForm={setShowForm} showForm={showForm} />
            ) : (<></>)}
        </>
    );
}

export default SalaryComponents;
  