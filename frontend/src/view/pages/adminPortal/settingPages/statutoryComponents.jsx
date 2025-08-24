import { useState } from "react";
import { tabsStatutoryComponents } from "../../../../../data/dummy";
import HeaderReusable from "../../../component/setting/headerReusable";
import ButtonReusable from "../../../component/buttonReusable";
import FormStatutoryComponents from "../../../component/setting/StatutoryComponents/formStatutoryComponents";

function StatutoryComponents() {
    const [activeTab, setActiveTab] = useState(tabsStatutoryComponents[0]);
    const [enableSpk, setEnableSpk] = useState(false);

    return (
        <>
            {!enableSpk ? (
            <div className="w-full h-full flex-col flex items-start justify-start">
                <HeaderReusable title="Statutory Components" tabs={tabsStatutoryComponents} activeTab={activeTab} setActiveTab={setActiveTab} needTabs={true} />
                {activeTab === "SPK" && (
                    <>
                        <div className="w-full h-screen flex flex-col items-center justify-center bg-white space-y-2">
                            <h1 className="font-bold text-lg">Are you registered for SPK?</h1>
                            <p className="w-1/3 text-center">Any organisation with 20 or more employees must register for the Employee Provident Fund (SPK) scheme, a retirement benefit plan for all salaried employees.</p>
                            <ButtonReusable title="Enable SPK" action={() => {
                                setEnableSpk(true);
                            }} isBLue={true} />
                        </div>
                    </>
                )}
            </div>
            ) : (
                <FormStatutoryComponents />
            )}
            
        </>
    );
}

export default StatutoryComponents;
  