import { useState } from "react";
import { OrganisationTopBarSettings } from "../../../../../data/subSidebar";
import HeaderReusable from "../../../component/setting/headerReusable";
import OrganisationProfile from "./organisationProfile";
import OrganisationProfileForm from "../../../component/organisationProfiles/organisationProfileForm";

function OrganisationSetting() {
    const [activeIdx, setActiveIdx] = useState(0);
    const [showFormOrganizationProfiles, setShowFormOrganizationProfiles] = useState("");

    const handleShowForm = (formFor) => {
        setShowFormOrganizationProfiles(formFor);
    }

    return (
        <div className="w-full h-full flex flex-col items-start justify-start overflow-hidden">
            <HeaderReusable title={"Organisation Profiles"} />
            {!showFormOrganizationProfiles ? (
                <div className="w-full flex-1 flex items-start justify-start bg-gray-td-200 px-2 flex-col min-h-0">
                    <div className="w-full flex-1 py-5 space-y-5 overflow-y-scroll pe-2 min-h-0">
                        {/* Top bar buttons */}
                        <div className="w-full rounded-md bg-white p-3 flex space-x-2 flex-shrink-0">
                            {OrganisationTopBarSettings?.map((el, idx) => {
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

                        {/* Content area */}
                        <div className="w-full flex-1 rounded-md min-h-0">
                            {activeIdx === 0 && <OrganisationProfile handleShowForm={handleShowForm} />}
                        </div>
                    </div>
                </div>
            ) : (
                <OrganisationProfileForm setShowFormOrganizationProfiles={setShowFormOrganizationProfiles} showFormOrganizationProfiles={showFormOrganizationProfiles} />
            )}
        </div>
    );
}

export default OrganisationSetting;