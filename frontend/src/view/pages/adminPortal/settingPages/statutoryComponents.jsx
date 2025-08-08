import { useState } from "react";
import { tabsStatutoryComponents } from "../../../../../data/dummy";
import HeaderReusable from "../../../component/setting/headerReusable";

function StatutoryComponents() {
    const [activeTab, setActiveTab] = useState(tabsStatutoryComponents[0]);

    return (
        <div className="w-full h-full flex-col flex items-start justify-start">
            <HeaderReusable title="Statutory Components" tabs={tabsStatutoryComponents} activeTab={activeTab} setActiveTab={setActiveTab} needTabs={true} />
        </div>
    );
}

export default StatutoryComponents;
  