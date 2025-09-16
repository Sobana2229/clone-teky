import CardSetting from "../../../component/setting/cardSetting";
import { dummyLoops } from "../../../../../data/dummy";
import HeaderReusable from "../../../component/setting/headerReusable";
import { useLocation } from "react-router-dom";
import zohoStore from "../../../../store/zohoStoreManagement";
import { useEffect, useState } from "react";
import organizationStoreManagements from "../../../../store/tdPayroll/setting/organization";
import PaginationPages from "../../../component/paginations";
import Modal from "react-modal";
import FormModal from "../../../component/formModal";
import { toast } from "react-toastify";
import FormWorkLocation from "../../../component/setting/Organisation/formWorkLocation";
import UploadFormFile from "../../../component/uploadFormFile";

function WorkLocations({setIsUpdate, setTempUuid, handleShowFormWorkLocations, setFormData}) {
    const {pathname} = useLocation();
    const { fetchOrganizationSetting, workLocationList, loading, deleteOrganizationSetting, updateOrganizationSetting } = organizationStoreManagements();
    const [showUploadFile, setShowUploadFile] = useState(false);

    useEffect(() => {
        if(workLocationList.length === 0){
            const access_token = localStorage.getItem("accessToken");
            fetchOrganizationSetting("work-location", access_token, true);
        }
    }, [pathname]);

    const handleEdit = async (uuid) => {
        setIsUpdate(true);
        setTempUuid(uuid);
        const access_token = localStorage.getItem("accessToken");
        const response = await fetchOrganizationSetting("work-location", access_token, false, uuid);
        if(response){ 
            setFormData({
                workLocationName: response?.workLocationName,
                addressLine1: response?.addressLine1,
                addressLine2: response?.addressLine2,
                state: response?.stateId,
                city: response?.cityId,
                pincode: response?.postalCode,
                addressDetail: response?.addressDetail,
            });
            handleShowFormWorkLocations('Work Locations', true);
        }
    }

    const handleActionPopUp = async (uuid, isDelete) => {
        let response;
        const access_token = localStorage.getItem("accessToken");
        if(isDelete){
            response = await deleteOrganizationSetting("work-location", access_token, uuid);
        }else{
            const access_token = localStorage.getItem("accessToken");
            const workLocationData = await fetchOrganizationSetting("work-location", access_token, false, uuid);
            if(workLocationData){ 
                const body = {
                    workLocationName: workLocationData?.workLocationName,
                    addressLine1: workLocationData?.addressLine1,
                    addressLine2: workLocationData?.addressLine2,
                    state: workLocationData?.stateId,
                    city: workLocationData?.cityId,
                    pincode: workLocationData?.postalCode,
                    status: workLocationData?.status === "active" ? "inactive" : "active"
                }
                response = await updateOrganizationSetting(body, "work-location", access_token, uuid);
            }
        }
        if(response){ 
            await fetchOrganizationSetting("work-location", access_token, true);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
        }
    };

    const handleShowUploadForm = () => {
        setShowUploadFile(!showUploadFile);
    }
    return (
        <div className="w-full h-full flex-col flex items-start justify-start">
            {showUploadFile ? (
                <div className='w-full flex items-start justify-start p-5'>
                    <UploadFormFile handleShowForm={handleShowUploadForm} sampleFile={"work-location"} />     
                </div>
            ) : (
                <div className={`w-full`}>
                    <div className={`w-full grid grid-cols-4 items-start justify-start gap-5`}>
                        {workLocationList?.list?.map((el, idx) => {
                            return (
                                <CardSetting key={el?.uuid} data={el} cardFor="workLocations" handleEdit={handleEdit} handleActionPopUp={handleActionPopUp} />     
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default WorkLocations;