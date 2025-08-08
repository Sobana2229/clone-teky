import { useState } from "react";
import { tabsSalaryComponents } from "../../../../../data/dummy";
import HeaderReusable from "../../../component/setting/headerReusable";

function SalaryComponents() {
    const [activeTab, setActiveTab] = useState(tabsSalaryComponents[0]);

    return (
        <div className="w-full h-full flex-col flex items-start justify-start">
            <HeaderReusable title="Salary Components" tabs={tabsSalaryComponents} activeTab={activeTab} setActiveTab={setActiveTab} needTabs={true} isAddData={true} addDataTitle="Add Component" />
        </div>
    );
}

export default SalaryComponents;
  