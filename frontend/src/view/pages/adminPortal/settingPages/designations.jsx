import { useEffect, useState } from "react";
import { designationsHeaders } from "../../../../../data/dummy";
import HeaderReusable from "../../../component/setting/headerReusable";
import TableReusable from "../../../component/setting/tableReusable";
import { useLocation } from "react-router-dom";
import organizationStoreManagements from "../../../../store/tdPayroll/setting/organization";
import PaginationPages from "../../../component/paginations";
import Modal from "react-modal";
import FormModal from "../../../component/formModal";
import { toast } from "react-toastify";
import UploadFormFile from "../../../component/uploadFormFile";

function Designations() {
    const {pathname} = useLocation();
    const [currentPage, setCurrentPage] = useState(1);
    const { fetchOrganizationSetting, designationList, loading, deleteOrganizationSetting, createOrganizationSetting, updateOrganizationSetting } = organizationStoreManagements();
    const [modalDesignation, setModalDesignation] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [tempUuid, setTempUuid] = useState("");
    const [formData, setFormData] = useState({
        name: "",
    });
    const [showUploadFile, setShowUploadFile] = useState(false);

    useEffect(() => {
        if(designationList.length === 0){
          const access_token = localStorage.getItem("accessToken");
          fetchOrganizationSetting("designation", access_token, true);
        }
    }, [pathname]);

    const handleShowModal = () => {
        setIsUpdate(false);
        setTempUuid("");
        setModalDesignation(true) 
    }

    const handleCreate = async (name) => {
        const formData = { name }
        const access_token = localStorage.getItem("accessToken");
        const response = await createOrganizationSetting(formData, "designation", access_token);
        if(response){
            await fetchOrganizationSetting("designation", access_token, true);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
            setModalDesignation(false);
        }
    }

    const handleEdit = async (uuid) => {
        setModalDesignation(true);
        setIsUpdate(true);
        setTempUuid(uuid);
        const access_token = localStorage.getItem("accessToken");
        const response = await fetchOrganizationSetting("designation", access_token, false, uuid);
        if(response){ 
            setFormData({
                name: response?.name,
            });
        }
    }

    const submitEdit = async () => {
        setIsUpdate(false);
        setTempUuid("");
        const access_token = localStorage.getItem("accessToken");
        let response = await updateOrganizationSetting(formData, "designation", access_token, tempUuid);
        if(response){
            await fetchOrganizationSetting("designation", access_token, true);
            setFormData({
                name: "",
            });
            setModalDesignation(false);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
        }
    }

    const handleDelete = async (uuid) => {
        const access_token = localStorage.getItem("accessToken");
        const response = await deleteOrganizationSetting("designation", access_token, uuid);
        if(response){ 
            await fetchOrganizationSetting("designation", access_token, true);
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
            <HeaderReusable title="Designations" isAddData={true} addDataTitle="New Designations" isDonwload={true} needIconAddData={true} handleShowModal={handleShowModal} handleShowUploadForm={handleShowUploadForm} showUploadFile={showUploadFile} />

            {showUploadFile ? (
                <div className='w-full flex items-start justify-start p-5'>
                    <UploadFormFile handleShowForm={handleShowUploadForm} sampleFile={"designation"} />     
                </div>
            ) : (
                <>
                    <TableReusable dataHeaders={designationsHeaders} dataTable={designationList?.list} tableFor="Designations" handleEdit={handleEdit} handleDelete={handleDelete} />
                    <div className="w-full absolute bottom-5 flex items-center justify-end">
                        <PaginationPages totalPages={designationList?.totalPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
                    </div>
                </>
            )}

            <Modal
                isOpen={modalDesignation}
                contentLabel="Full Screen Modal"
                ariaHideApp={false}
                style={{
                overlay: {
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    zIndex: 1000,
                },
                content: {
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    border: "none",
                    backgroundColor: "transparent",
                    padding: 0,
                    margin: 0,
                    overflow: "hidden",
                },
                }}>
                <FormModal
                    setShowModal={setModalDesignation} 
                    submit={handleCreate}
                    submitEdit={submitEdit}
                    isSingle={true}
                    label={"Designation"}
                    titleForm={"Designation"}
                    isUpdate={isUpdate}
                    tempUuid={tempUuid}
                    data={formData}
                    setData={setFormData}
                    setIsUpdate={setIsUpdate}
                    setTempUuid={setTempUuid}
                />
            </Modal>
        </div>
    );
}

export default Designations;
  