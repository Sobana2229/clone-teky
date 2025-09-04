import React, { useEffect, useState } from 'react';
import { Info } from '@phosphor-icons/react';
import HeaderReusable from "../../../component/setting/headerReusable";
import TableReusable from '../../../component/setting/tableReusable';
import { senderEmailSettingHeaders } from '../../../../../data/dummy';
import PaginationPages from '../../../component/paginations';
import Modal from "react-modal";
import { toast } from "react-toastify";
import FormModal from '../../../component/formModal';
import senderEmailPreferenceManagements from '../../../../store/tdPayroll/setting/senderEmailPreference';

function SenderEmailPreference() {
    const { fetchSenderEmailPreference, dataSenderEmailPreference } = senderEmailPreferenceManagements();
    const [currentPage, setCurrentPage] = useState(1);
    const [showFormSenderEmail, setShowFormSenderEmail] = useState(false);
    
    useEffect(() => {
        if(!dataSenderEmailPreference){
            const params = {
                limit: 10, 
                page: currentPage,
            };
            const access_token = localStorage.getItem("accessToken");
            fetchSenderEmailPreference(access_token, params);
        }
    }, []);

    const handleResendEmail = (emailId) => {
        console.log('Resending verification email for ID:', emailId);
    };

    const handleEdit = (emailId) => {
        console.log('Editing email with ID:', emailId);
    };

    const handleDelete = (emailId) => {
        console.log(emailId);
    };
    return (
     <div className="w-full h-screen flex flex-col items-start justify-start relative">
        <HeaderReusable title="Sender Email Preference" isAddData={true} addDataTitle="add sender" handleShowModal={() => setShowFormSenderEmail(!showFormSenderEmail)} />
        <div className="w-full bg-white">
            {/* Public Domains Section */}
            <div className="p-6">
                <div className="flex items-center gap-2 mb-4">
                    <h2 className="text-lg font-medium text-gray-800">Public Domains</h2>
                    <Info className="w-4 h-4 text-gray-400" />
                </div>
                
                <div className="w-full flex items-center border rounded-md">
                    <div className="w-[20%] h-[100px] flex items-start justify-center flex-col p-5">
                        <p className="text-sm text-gray-600 mb-2">EMAILS ARE SENT THROUGH</p>
                        <div className="">
                            <p className="font-medium text-gray-800">Email address of Zoho Payroll</p>
                            <p className="text-sm text-gray-500">(message-service@mail.zohopayroll.com)</p>
                        </div>
                    </div>
                    <div className="flex-1 h-[100px] bg-blue-50 flex items-start justify-start flex-col p-5">
                        <div className="flex items-start gap-3">
                            <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                            <div className="text-sm text-blue-800">
                                <p>
                                    If you send emails from public domain, they are likely to land in the Spam folder. So, if emails are sent with any of the following email addresses in the From field, emails will be sent from message-service@mail.zohopayroll.com. If you still want to send emails using the public domain, 
                                    <span className="text-blue-600 font-medium cursor-pointer hover:underline ml-1">Change Setting</span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <TableReusable dataHeaders={senderEmailSettingHeaders} dataTable={dataSenderEmailPreference?.list} tableFor="senderEmailSetting" handleEdit={handleEdit} handleDelete={handleDelete} />
        <div className="w-full absolute bottom-5 flex items-center justify-end">
            <PaginationPages totalPages={dataSenderEmailPreference?.totalPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
        </div>

        <Modal
            isOpen={showFormSenderEmail}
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
                setShowModal={setShowFormSenderEmail} 
                label={"Sender Email Preference"}
                formFor={"senderemailpreference"}
            />
        </Modal>
     </div>
    );
}

export default SenderEmailPreference;
  