import { useState } from 'react';
import GuideLeaveAndAttendance from '../../../component/leaveAndAttendance/guideLeaveAndAttendance';
import HeaderLeaveAndAttendance from '../../../component/leaveAndAttendance/headerLeaveAndAttendance';
import TableReusable from '../../../component/setting/tableReusable';
import { holidayLeaveAndAttandanceDummy, holidayLeaveAndAttandanceHeaders } from '../../../../../data/dummy';
import Modal from "react-modal";
import FormModal from "../../../component/formModal";
import { toast } from "react-toastify";
import FormLeaveAndAttendance from '../../../component/leaveAndAttendance/formLeaveAndAttendance';
import UploadFormLeaveAndAttendance from '../../../component/leaveAndAttendance/uploadFormLeaveAndAttendance';
import FormExportFileLeaveAndAttendance from '../../../component/leaveAndAttendance/formExportFileLeaveAndAttendance';

function LeaveAndAttendance() {
    const [sectionActive, setSectionActive] = useState("");
    const [formSection, setFormSection] = useState("");
    const [isUpdate, setIsUpdate] = useState(false);
    const [showUploadFile, setShowUploadFile] = useState(false);
    const [showExportFile, setShowExportFile] = useState(false);
    const [ExportTypeFile, setExportTypeFile] = useState("");

    const handleConfiguration = (section) => {
        if(section === sectionActive) {
            setSectionActive("")
            return;
        }
        setSectionActive(section)
    }

    const handleShowForm = (section) => {
       if(section === formSection) {
            setFormSection("")
            return;
        }
        setShowUploadFile(false)
        setFormSection(section);
    }

    const handleEdit = (uuid) => {
        console.log(uuid);
        setFormSection(sectionActive);
    }

    const handleFileAction = (type) => {
       if(type == "Import") {
        setShowUploadFile(true)
        return;
       }
       setShowExportFile(true);
       setExportTypeFile(type);
    }

    const handleShowUploadForm = () => {
        setShowUploadFile(false)
    }
    
    return (
        <div className={`w-full h-full flex-col flex items-center ${sectionActive ? "justify-start" : "justify-center"}`}>
            {!sectionActive ? (
                <GuideLeaveAndAttendance handleConfiguration={handleConfiguration} />
            ) : (
                <>
                    <HeaderLeaveAndAttendance section={sectionActive} handleConfiguration={handleConfiguration} handleShowForm={handleShowForm} activeForm={formSection} handleOption={handleFileAction} showFormUpload={showUploadFile} />
                    {showUploadFile ? (
                        <div className='w-full flex items-start justify-start p-5'>
                            <UploadFormLeaveAndAttendance handleShowForm={handleShowUploadForm} />     
                        </div>
                    ) : !formSection ? (
                        <TableReusable dataHeaders={holidayLeaveAndAttandanceHeaders} dataTable={holidayLeaveAndAttandanceDummy} tableFor={sectionActive} handleEdit={handleEdit} />
                    ) : null}
                    
                    <div className="w-full flex items-start justify-start">
                        {formSection === "holiday" && <FormExportFileLeaveAndAttendance handleShowForm={handleShowForm} section={sectionActive} />}
                    </div>
                </>
            )}

            <Modal
                isOpen={showExportFile}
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
                    setShowModal={setShowExportFile} 
                    isSingle={true}
                    label={ExportTypeFile}
                    titleForm={ExportTypeFile}
                    isExportFile={true}
                />
            </Modal>
        </div>
    );
}

export default LeaveAndAttendance;