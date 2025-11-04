import { useEffect, useRef, useState } from "react";
import SalaryComponentsDisplayTable from "../../../component/setting/salaryComponents/salaryComponentsDisplayTable";
import FormEarningSalaryComponents from "../../../component/setting/salaryComponents/formEarningSalaryComponents";
import FormReimbursementSalaryComponents from "../../../component/setting/salaryComponents/formReimbursementSalaryComponents";
import HeaderReusable from "../../../component/setting/headerReusable";
import { tabsSalaryComponents } from "../../../../../data/dummy";
import { ArrowDown, CaretDownIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import { checkPermission } from "../../../../../helper/globalHelper";
import authStoreManagements from "../../../../store/tdPayroll/auth";

function SalaryComponents() {
    const navigate = useNavigate();
    const [showForm, setShowForm] = useState("");
    const [activeIdx, setActiveIdx] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [isCreate, setIsCreate] = useState(false);
    const dropdownRef = useRef(null);
    const { user } = authStoreManagements();

    const filteredTabs = tabsSalaryComponents.filter(tab => {
        if (tab === "Reimbursements") {
            return checkPermission(user, "Reimbursement And FBP Settings", "Full Access");
        }
        return true;
    });

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <div className="w-full h-full flex flex-col items-start justify-start overflow-hidden pt-14">
            <HeaderReusable title={"Salary Components"}  handleBack={() => navigate(-1)} />
            <div className="w-full flex-1 flex items-start justify-start bg-gray-td-200 px-2 flex-col min-h-0">
                <div className="w-full flex-1 py-5 space-y-5 overflow-y-auto pe-2 min-h-0">
                    {/* Top bar buttons */}
                    <div className="w-full rounded-md bg-white p-3 flex items-center justify-between space-x-2 flex-shrink-0">
                        <div className="flex">
                            {filteredTabs?.map((el, idx) => {
                                const isActive = idx === activeIdx;
                                return (
                                    <button
                                        key={idx}
                                        onClick={() => {
                                                setActiveIdx(idx)
                                                setShowForm("")
                                            }
                                        }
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
                            <div className="relative" ref={dropdownRef}>
                                <button 
                                    onClick={() => setIsOpen(!isOpen)}
                                    className="py-3 px-6 rounded-lg transition-all bg-blue-td-500 text-white shadow-md hover:shadow-lg flex items-center justify-center space-x-3 min-w-[160px]"
                                >
                                    <p className="font-medium">Add Component</p>
                                    <CaretDownIcon 
                                        size={18} 
                                        className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {/* Modal Dropdown */}
                                {isOpen && (
                                    <>                                        
                                        {/* Dropdown content */}
                                        <div className="absolute top-full mt-2 left-0 w-full bg-white rounded-lg shadow-xl border border-gray-td-200 z-50 overflow-hidden">
                                            <div className="">
                                                {filteredTabs?.map((component, idx) => (
                                                    <button
                                                        key={idx}
                                                        onClick={() =>  {
                                                            setShowForm(component);
                                                            setIsOpen(false);
                                                            setIsCreate(true);
                                                        }}
                                                        className="w-full px-4 py-3 text-left text-gray-td-700 hover:bg-gray-td-50 transition-colors duration-150 flex items-center space-x-3 border-l-4 border-transparent hover:border-blue-td-500"
                                                    >
                                                        {/* Icon berdasarkan component type */}
                                                        <div className={`w-2 h-2 rounded-full`} />
                                                        <span className="font-medium capitalize">{component}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {!showForm ?(
                        <div className="w-full flex-1 rounded-md min-h-0">
                            <SalaryComponentsDisplayTable indexTab={activeIdx} setShowForm={setShowForm} />
                        </div>
                    ) : showForm === "Earnings" ? (
                        <FormEarningSalaryComponents setShowForm={setShowForm} showForm={showForm} isCreate={isCreate} setIsCreate={setIsCreate} />
                    ): showForm === "Reimbursements" ? (
                        <FormReimbursementSalaryComponents setShowForm={setShowForm} showForm={showForm} isCreate={isCreate} setIsCreate={setIsCreate} />
                    ) : (<></>)}
                </div>
            </div>
        </div>
    );
}

export default SalaryComponents;
