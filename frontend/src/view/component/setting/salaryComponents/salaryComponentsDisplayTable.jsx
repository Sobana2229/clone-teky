import { useEffect, useState } from "react";
import { salaryComponentEarningHeaders, salaryComponentReimbursementHeaders, tabsSalaryComponents } from "../../../../../data/dummy";
import HeaderReusable from "../headerReusable";
import TableReusable from "../tableReusable";
import PaginationPages from "../../paginations";
import salaryComponentStoreManagements from "../../../../store/tdPayroll/setting/salaryComponent";
import { toast } from "react-toastify";

function SalaryComponentsDisplayTable({setShowForm, showForm}) {
    const { fetchSalaryComponent, listEarning, getOneSalaryComponent, clearData, deleteSalaryComponent, listReimbursement, changeStatusSalaryComponent } = salaryComponentStoreManagements();
    const [activeTab, setActiveTab] = useState(tabsSalaryComponents[0]);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        if(!listEarning){
            const access_token = localStorage.getItem("accessToken");
            fetchSalaryComponent(access_token, "earning");
        }
    }, [listEarning]);

    useEffect(() => {
        if(!listReimbursement){
            const access_token = localStorage.getItem("accessToken");
            fetchSalaryComponent(access_token, "reimbursement");
        }
    }, [listReimbursement]);
    
    const handleEdit = async (uuid, item, type) => {
        const access_token = localStorage.getItem("accessToken");
        await getOneSalaryComponent(access_token, type, uuid);
        setShowForm(item);
    }

    const handleShowForm = async (item) => {
        clearData();
        setShowForm(item);
    }
    
    const handleDelete = async (uuid, item, type) => {
        const access_token = localStorage.getItem("accessToken");
        const response = await deleteSalaryComponent(access_token, type, uuid);
        if(response){ 
            await fetchSalaryComponent(access_token, type);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
        }
    }
    const handleChangeActiveStatus = async (uuid, item, type) => {
        const access_token = localStorage.getItem("accessToken");
        const response = await changeStatusSalaryComponent(access_token, type, uuid);
        if(response){ 
            await fetchSalaryComponent(access_token, type);
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
        }
    }
    return (
        <div className="w-full h-full flex-col flex items-start justify-start relative">
            <HeaderReusable title="Salary Components" tabs={tabsSalaryComponents} activeTab={activeTab} setActiveTab={setActiveTab} needTabs={true} isAddData={true} addDataTitle="Add Component" setShowForm={handleShowForm} />

            <>
                <TableReusable dataHeaders={
                    activeTab === "Earnings" ? salaryComponentEarningHeaders : activeTab === "Reimbursements" ? salaryComponentReimbursementHeaders : []
                } dataTable={
                    activeTab === "Earnings" ? listEarning?.list : activeTab === "Reimbursements" ? listReimbursement?.list : []
                } tableFor={activeTab} handleEdit={handleEdit} handleDelete={handleDelete} handleChangeActiveStatus={handleChangeActiveStatus} />
                <div className="w-full absolute bottom-5 flex items-center justify-end">
                    <PaginationPages totalPages={
                        activeTab === "Earnings" ? listEarning?.totalPages : activeTab === "Reimbursements" ? listReimbursement?.totalPages : 0
                    } currentPage={currentPage} setCurrentPage={setCurrentPage} />
                </div>
            </>
        </div>
    );
}

export default SalaryComponentsDisplayTable;
  