import { useState } from "react";
import { tabsSalaryComponents } from "../../../../../data/dummy";
import SalaryComponentsDisplayTable from "../../../component/setting/salaryComponents/salaryComponentsDisplayTable";
import FormEarningSalaryComponents from "../../../component/setting/salaryComponents/formEarningSalaryComponents";

function SalaryComponents() {
    const [showForm, setShowForm] = useState("");
    return (
        <>
            {!showForm ? (
                <SalaryComponentsDisplayTable setShowForm={setShowForm} />
            ) : showForm === "Earnings" ? (
                <FormEarningSalaryComponents setShowForm={setShowForm} />
            ): (<></>)}
        </>
    );
}

export default SalaryComponents;
  