import { useEffect, useState } from "react";
import { tabsStatutoryComponents } from "../../../../../data/dummy";
import HeaderReusable from "../../../component/setting/headerReusable";
import ButtonReusable from "../../../component/buttonReusable";
import FormSpkStatutoryComponents from "../../../component/setting/StatutoryComponents/formSpkStatutoryComponents";
import statutoryComponentStoreManagements from "../../../../store/tdPayroll/setting/statutoryComponent";
import EmployeesProvidentFundDisplay from "../../../component/setting/StatutoryComponents/employeesProvidentFundDisplay";

function StatutoryComponents() {
    const { fetchStatutoryComponent, statutoryComponentSpk } = statutoryComponentStoreManagements();
    const [activeTab, setActiveTab] = useState(tabsStatutoryComponents[0]);
    const [enableSpk, setEnableSpk] = useState(false);
    const [showForm, setShowForm] = useState(false);
    
    useEffect(() => {
        if (statutoryComponentSpk) {
            setEnableSpk(statutoryComponentSpk?.isEnable);
        }else{
            const access_token = localStorage.getItem("accessToken");
            fetchStatutoryComponent(access_token, "spk");
        }
    }, [statutoryComponentSpk]);
    
    return (
        <>
            {!showForm ? (
                <div className="w-full h-full flex-col flex items-start justify-start bg-white rounded-md pb-10">
                    <EmployeesProvidentFundDisplay data={statutoryComponentSpk} setShowForm={setShowForm} />
                </div>
            ) : (
                <FormSpkStatutoryComponents setShowForm={setShowForm} />
            )}
            
        </>
    );
}

export default StatutoryComponents;
  