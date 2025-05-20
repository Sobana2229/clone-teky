import { useState } from "react";
import { RoleSettingDummy, RoleSettingHeaders, tabsUserAndRoles, userSettingDummy, userSettingHeaders } from "../../../../data/dummy";
import HeaderReusable from "../../component/setting/headerReusable";
import TableReusable from "../../component/setting/tableReusable";

function UsersAndRoles() {
    const [activeTab, setActiveTab] = useState(tabsUserAndRoles[0]);

    return (
        <div className="w-full h-full flex-col flex items-start justify-start">
            <HeaderReusable title="Statutory Components" tabs={tabsUserAndRoles} activeTab={activeTab} setActiveTab={setActiveTab} needTabs={true} isAddData={true} addDataTitle="Invite User" />
            {activeTab === "Users" ? (
                <TableReusable dataHeaders={userSettingHeaders} dataTable={userSettingDummy} tableFor="UserSettings" />
            ) : (
                <TableReusable dataHeaders={RoleSettingHeaders} dataTable={RoleSettingDummy} tableFor="RoleSettings" />
            )}
        </div>
    );
}

export default UsersAndRoles;
  