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
                    <HeaderReusable title="Statutory Components" tabs={tabsStatutoryComponents} activeTab={activeTab} setActiveTab={setActiveTab} needTabs={true} />
                    {(activeTab === "SPK" && !enableSpk) ? (
                        <>
                            <div className="w-full h-screen flex flex-col items-center justify-center bg-white space-y-2">
                                <h1 className="font-bold text-lg">Are you registered for SPK?</h1>
                                <p className="w-1/3 text-center">Any organisation with 20 or more employees must register for the Employee Provident Fund (SPK) scheme, a retirement benefit plan for all salaried employees.</p>
                                <ButtonReusable title="Enable SPK" action={() => {
                                    setShowForm(true);
                                }} isBLue={true} />
                            </div>
                        </>
                    ) : (
                        <EmployeesProvidentFundDisplay data={statutoryComponentSpk} setShowForm={setShowForm} />
                    )}
                </div>
            ) : (
                <FormSpkStatutoryComponents setShowForm={setShowForm} />
            )}
            
        </>
    );
}

export default StatutoryComponents;
  