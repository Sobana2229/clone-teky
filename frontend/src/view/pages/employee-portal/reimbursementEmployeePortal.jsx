import HeaderReusable from "../../component/setting/headerReusable";
import { FilePlus, Scroll } from "@phosphor-icons/react";
import { reimbursementEmployeePortalHeaders } from "../../../../data/dummy";
import { useEffect, useState } from "react";
import PaginationPages from "../../component/paginations";
import TableReusable from "../../component/setting/tableReusable";
import employeePortalStoreManagements from "../../../store/tdPayroll/employeePortal";
import FormReimbursementEmployeePortal from "../../component/employeePortal/fomrReimbursement";
import { toast } from "react-toastify";
import { CustomToast } from "../../component/customToast";

function ReimbursementEmployeePortal() {
    const [currentPage, setCurrentPage] = useState(1);
    const { getReimbursementEmployee, dataReimbursementEmployeeList, dataReimbursementEmployee, loading, modifyReimbursementEmployee, getOneReimbursementEmployee } = employeePortalStoreManagements();
    const [showForm, setShowForm] = useState(false);
    const [tempData, setTempData] = useState(undefined);
    const [tempUuid, setTempUuid] = useState("");
    const [isUpdate, setIsUpdate] = useState(false);

    useEffect(() => {
        if(!dataReimbursementEmployeeList){
            const access_token = localStorage.getItem("accessToken");
            getReimbursementEmployee(access_token, 'reimbursementList');
        }
    }, []);

    useEffect(() => {
        if(!dataReimbursementEmployee){
            const access_token = localStorage.getItem("accessToken");
            getReimbursementEmployee(access_token, 'reimbursement');
        }
    }, []);

    const handleShowModal = async () => {
        if (!showForm) {
            setTempData(undefined);
            setIsUpdate(false);
            setTempUuid("");
        }
        setShowForm(!showForm);
    }

    const handleCancel = () => {
        setShowForm(false);
        setTempData(undefined);
        setIsUpdate(false);
        setTempUuid("");
    }

    const handleDelete = async (uuid) => {    
        const access_token = localStorage.getItem("accessToken");
        const response = await modifyReimbursementEmployee(access_token, "delete-reimbursement", uuid, {} );
        if(response){
            await getReimbursementEmployee(access_token, 'reimbursementList');
            toast(<CustomToast message={response} status={"success"} />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: {
                    background: 'transparent',
                    boxShadow: 'none',
                    padding: 0
                }
            });    
        }
    }

    const handleEdit = async (uuid, type) => {
        const access_token = localStorage.getItem("accessToken");
        if(type == 'status'){
            const response = await modifyReimbursementEmployee(access_token, "status-reimbursement", uuid, {} );
            if(response){
                await getReimbursementEmployee(access_token, 'reimbursementList');
                toast(<CustomToast message={response} status={"success"} />, {
                    autoClose: 3000,
                    closeButton: false,
                    hideProgressBar: true,
                    position: "top-center",
                    style: {
                        background: 'transparent',
                        boxShadow: 'none',
                        padding: 0
                    }
                });    
            }
        }else{
            const data = await getOneReimbursementEmployee(access_token, 'reimbursement', uuid);
            setTempData(data);
            setShowForm(true);
            setIsUpdate(true);
            setTempUuid(uuid);
        }
    }

    // CALCULATE USAGE untuk balance display dengan parent-child structure
    const calculateReimbursementUsage = (componentUuid) => {
        if (!dataReimbursementEmployeeList?.list) return 0;
        
        let totalUsed = 0;
        
        // Loop through parent claims
        dataReimbursementEmployeeList.list.forEach(claim => {
            // Loop through bills dalam setiap claim
            if (claim.bills && claim.bills.length > 0) {
                claim.bills.forEach(bill => {
                    if (bill.salaryDetailComponentUuid === componentUuid && 
                        ['approve', 'submitted'].includes(claim.status)) {
                        totalUsed += parseFloat(bill.billAmount || 0);
                    }
                });
            } else {
                // FALLBACK: Old single record structure (backward compatibility)
                if (claim.salaryDetailComponentUuid === componentUuid && 
                    ['approve', 'submitted'].includes(claim.status)) {
                    totalUsed += parseFloat(claim.billAmount || 0);
                }
            }
        });
        
        return totalUsed;
    };
    
    return (
        <div className="w-full h-full flex-col flex items-start justify-start">
            <HeaderReusable 
                title={showForm ? (isUpdate ? "Edit Claim" : "Add Claim") : "Reimbursement"} 
                isAddData={!showForm} 
                addDataTitle="Add Claim" 
                handleShowModal={handleShowModal} 
            />
            {!showForm ? (
                <>
                    <div className="w-full p-5 bg-blue-td-50 flex items-center justify-start space-x-3">
                        <div className="w-full flex items-center justify-start space-x-5">
                           {dataReimbursementEmployee?.SalaryDetailComponents?.map(el => {
                                // UPDATED: Calculate usage dengan parent-child structure
                                const totalUsed = calculateReimbursementUsage(el.uuid);
                                const availableAmount = parseFloat(el?.amount || 0);
                                const remainingAmount = availableAmount - totalUsed;                                
                                
                                return (
                                    <div key={el.uuid} className="w-full flex items-center justify-start space-x-5">
                                        <div className="h-14 w-14 rounded-full bg-white flex-col space-y-2 flex items-center justify-center">
                                            <FilePlus className="text-3xl" /> 
                                        </div>
                                        <div className="flex flex-col items-start justify-start">
                                            <h1 className="font-medium">
                                                $ {remainingAmount.toFixed(2)} / $ {availableAmount.toFixed(2)}
                                            </h1>
                                            <p className="text-lg text-gray-td-400">
                                                {el?.SalaryComponentReimbursement?.nameInPaysl}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                Used: $ {totalUsed.toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <div className="w-full h-full flex flex-col relative space-y-5 p-5">
                        <div className="flex items-center justify-start space-x-2 px-5">
                            <Scroll className="text-xl" />
                            <h1 className="text-xl font-medium">All Claims</h1>
                        </div>
                        <>
                            <TableReusable 
                                dataHeaders={reimbursementEmployeePortalHeaders} 
                                dataTable={dataReimbursementEmployeeList?.list}
                                tableFor={"reimbursementEmployeePortal"} 
                                handleDelete={handleDelete}
                                handleEdit={handleEdit}
                            />
                            <div className="w-full absolute bottom-5 flex items-center justify-end">
                                <PaginationPages 
                                totalPages={dataReimbursementEmployeeList?.totalPage} 
                                currentPage={currentPage} 
                                setCurrentPage={setCurrentPage} 
                                />
                            </div>
                        </>
                    </div>
                </>
            ) : (
                <FormReimbursementEmployeePortal 
                    key={tempUuid || 'create'}
                    handleCancel={handleCancel} 
                    data={tempData} 
                    isUpdate={isUpdate} 
                    tempUuid={tempUuid} 
                />
            )}
        </div>
    );
}

export default ReimbursementEmployeePortal;