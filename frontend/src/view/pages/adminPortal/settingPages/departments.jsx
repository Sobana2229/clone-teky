import { useLocation } from "react-router-dom";
import { dapartementDummy, dapartementHeaders } from "../../../../../data/dummy";
import HeaderReusable from "../../../component/setting/headerReusable";
import TableReusable from "../../../component/setting/tableReusable";
import { useEffect, useState } from "react";
import organizationStoreManagements from "../../../../store/tdPayroll/setting/organization";
import PaginationPages from "../../../component/paginations";
import Modal from "react-modal";
import FormModal from "../../../component/formModal";
import { toast } from "react-toastify";
import UploadFormFile from "../../../component/uploadFormFile";

function Departments() {
    const {pathname} = useLocation();
    const [currentPage, setCurrentPage] = useState(1);
    const { fetchOrganizationSetting, departementList, loading, deleteOrganizationSetting } = organizationStoreManagements();
    const [modalDepartement, setModalDepartement] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [tempUuid, setTempUuid] = useState("");
    const [formData, setFormData] = useState({
        name: "",
        departmentCode: "",
        description: "",
    });
    const [showUploadFile, setShowUploadFile] = useState(false);

    useEffect(() => {
        if(departementList.length === 0){
          const access_token = localStorage.getItem("accessToken");
          fetchOrganizationSetting("departement", access_token, true);
        }
    }, [pathname]);

    const handleShowModal = async () => {
        setFormData({
            name: "",
            departmentCode: "",
            description: "",
        })
        setIsUpdate(false);
        setTempUuid("");
        setModalDepartement(true)
    }

    const handleEdit = async (uuid) => {
        setModalDepartement(true);
        setIsUpdate(true);
        setTempUuid(uuid);
        const access_token = localStorage.getItem("accessToken");
        const response = await fetchOrganizationSetting("departement", access_token, false, uuid);
        if(response){ 
            setFormData({
                name: response?.name,
                departmentCode: response?.departmentCode,
                description: response?.description,
            });
        }
    }

    const handleDelete = async (uuid) => {
        const access_token = localStorage.getItem("accessToken");
        const response = await deleteOrganizationSetting("departement", access_token, uuid);
        if(response){ 
            await fetchOrganizationSetting("departement", access_token, true);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
        }
    }

    const handleShowUploadForm = () => {
        setShowUploadFile(!showUploadFile);
    }
    return (
        <div className="w-full h-full flex-col flex items-start justify-start relative">
            <HeaderReusable title="Departments" isAddData={true} addDataTitle="New Departments" isDonwload={true} needIconAddData={true} handleShowModal={handleShowModal} handleShowUploadForm={handleShowUploadForm} showUploadFile={showUploadFile} />

            {showUploadFile ? (
                <div className='w-full flex items-start justify-start p-5'>
                    <UploadFormFile handleShowForm={handleShowUploadForm} sampleFile={"departement"} />     
                </div>
            ) : (
                <>
                    <TableReusable dataHeaders={dapartementHeaders} dataTable={departementList?.list} tableFor="Departments" handleEdit={handleEdit} handleDelete={handleDelete} />
                    <div className="w-full absolute bottom-5 flex items-center justify-end">
                        <PaginationPages totalPages={departementList?.totalPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
                    </div>
                </>
            )}

            <Modal
                isOpen={modalDepartement}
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
                    setShowModal={setModalDepartement} 
                    titleForm={"Departement"}
                    isSetting={true}
                    formFor={"departement"}
                    data={formData}
                    isUpdate={isUpdate}
                    tempUuid={tempUuid}
                    setIsUpdate={setIsUpdate}
                    setTempUuid={setTempUuid}
                />
            </Modal>
        </div>
    );
}

export default Departments;
  