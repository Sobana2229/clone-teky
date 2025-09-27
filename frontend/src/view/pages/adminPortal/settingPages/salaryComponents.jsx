import { useState } from "react";
import SalaryComponentsDisplayTable from "../../../component/setting/salaryComponents/salaryComponentsDisplayTable";
import FormEarningSalaryComponents from "../../../component/setting/salaryComponents/formEarningSalaryComponents";
import FormReimbursementSalaryComponents from "../../../component/setting/salaryComponents/formReimbursementSalaryComponents";
import HeaderReusable from "../../../component/setting/headerReusable";
import { tabsSalaryComponents } from "../../../../../data/dummy";
import { ArrowDown, CaretDownIcon } from "@phosphor-icons/react";

function SalaryComponents() {
    const [showForm, setShowForm] = useState("");
    const [activeIdx, setActiveIdx] = useState(0);
    return (
        <div className="w-full h-full flex flex-col items-start justify-start overflow-hidden pt-14">
            {!showForm && (
                <HeaderReusable title={"Salary Components"}  handleBack={() => navigate(-1)} />
            )}
            {!showForm ? (
                <div className="w-full flex-1 flex items-start justify-start bg-gray-td-200 px-2 flex-col min-h-0">
                    <div className="w-full flex-1 py-5 space-y-5 overflow-y-scroll pe-2 min-h-0">
                        {/* Top bar buttons */}
                        <div className="w-full rounded-md bg-white p-3 flex items-center justify-between space-x-2 flex-shrink-0">
                            <div className="flex">
                                {tabsSalaryComponents?.map((el, idx) => {
                                    const isActive = idx === activeIdx;
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => setActiveIdx(idx)}
                                            className={`py-2 px-4 rounded-md transition-all ${
                                                isActive
                                                    ? "bg-blue-td-500 text-white shadow-md shadow-blue-td-300"
                                                    : "bg-white"
                                            }`}
                                        >
                                            {el}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex items-center justify-center space-x-4">
                                <button onClick={() => {
                                    setShowForm(tabsSalaryComponents[activeIdx])
                                }} className={`py-2 px-4 rounded-md transition-all bg-blue-td-500 text-white shadow-md shadow-blue-td-300 flex  items-center justify-center space-x-2 capitalize space-x-4`}>
                                    <p>Add Component</p>
                                    <CaretDownIcon size={20} />
                                </button>
                            </div>
                        </div>
                        {/* Content area */}
                        <div className="w-full flex-1 rounded-md min-h-0">
                            <SalaryComponentsDisplayTable indexTab={activeIdx} setShowForm={setShowForm} />
                        </div>
                    </div>
                </div>
            ) : showForm === "Earnings" ? (
                <FormEarningSalaryComponents setShowForm={setShowForm} showForm={showForm} />
            ): showForm === "Reimbursements" ? (
                <FormReimbursementSalaryComponents setShowForm={setShowForm} showForm={showForm} />
            ) : (<></>)}
        </div>
    );
}

export default SalaryComponents;
  