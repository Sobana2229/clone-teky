import { useState } from "react";
import { OrganisationTopBarSettings } from "../../../../../data/subSidebar";
import HeaderReusable from "../../../component/setting/headerReusable";
import OrganisationProfile from "./organisationProfile";
import OrganisationProfileForm from "../../../component/organisationProfiles/organisationProfileForm";
import WorkLocations from "./workLocations";
import { Plus, PlusSquare } from "@phosphor-icons/react";
import WorkLocationForm from "../../../component/organisationProfiles/workLocationForm";

function OrganisationSetting() {
    const [activeIdx, setActiveIdx] = useState(0);
    const [showFormOrganizationProfiles, setShowFormOrganizationProfiles] = useState("");
    const [isUpdate, setIsUpdate] = useState(false);
    const [tempUuid, setTempUuid] = useState("");
    const [formData, setFormData] = useState({});

    const handleShowForm = (formFor, isEdit) => {
        if(!isEdit){
            setFormData({});
        }
        setShowFormOrganizationProfiles(formFor);
    }

    return (
        <div className="w-full h-full flex flex-col items-start justify-start overflow-hidden">
            <HeaderReusable title={"Organisation Profiles"} />
            {!showFormOrganizationProfiles ? (
                <div className="w-full flex-1 flex items-start justify-start bg-gray-td-200 px-2 flex-col min-h-0">
                    <div className="w-full flex-1 py-5 space-y-5 overflow-y-scroll pe-2 min-h-0">
                        {/* Top bar buttons */}
                        <div className="w-full rounded-md bg-white p-3 flex items-center justify-between space-x-2 flex-shrink-0">
                            <div className="flex">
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
                            {activeIdx === 1 && (
                                <button onClick={() => handleShowForm(OrganisationTopBarSettings[activeIdx])} className={`py-2 px-4 rounded-md transition-all bg-blue-td-500 text-white shadow-md shadow-blue-td-300 flex  items-center justify-center space-x-2 capitalize`}>
                                    <PlusSquare className="text-lg" />
                                    <p>add {OrganisationTopBarSettings[activeIdx]}</p>
                                </button>
                            )}
                        </div>

                        {/* Content area */}
                        <div className="w-full flex-1 rounded-md min-h-0">
                            {activeIdx === 0 && <OrganisationProfile handleShowForm={handleShowForm} />}
                            {activeIdx === 1 && <WorkLocations handleShowFormWorkLocations={handleShowForm} setIsUpdate={setIsUpdate} setTempUuid={setTempUuid} setFormData={setFormData} />}
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    {(showFormOrganizationProfiles == "organisation profile" || showFormOrganizationProfiles == "organisation address" || showFormOrganizationProfiles == "organisation bank Detail" || showFormOrganizationProfiles == "contact person") && (
                        <OrganisationProfileForm setShowFormOrganizationProfiles={setShowFormOrganizationProfiles} showFormOrganizationProfiles={showFormOrganizationProfiles} />
                    )}
                    {showFormOrganizationProfiles == "Work Locations" && (
                        <WorkLocationForm setShowFormOrganizationProfiles={setShowFormOrganizationProfiles} showFormOrganizationProfiles={showFormOrganizationProfiles} data={formData} isUpdate={isUpdate} tempUuid={tempUuid} setTempUuid={setTempUuid} />
                    )}
                </>
            )}
        </div>
    );
}

export default OrganisationSetting;