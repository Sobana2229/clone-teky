import { useEffect, useState } from "react";
import { salaryComponentHeaders, tabsSalaryComponents } from "../../../../../data/dummy";
import HeaderReusable from "../headerReusable";
import TableReusable from "../tableReusable";
import PaginationPages from "../../paginations";
import salaryComponentStoreManagements from "../../../../store/tdPayroll/setting/salaryComponent";
import { toast } from "react-toastify";

function SalaryComponentsDisplayTable({setShowForm}) {
    const { fetchSalaryComponent, listEarning, getOneSalaryComponent, clearData, deleteSalaryComponent } = salaryComponentStoreManagements();
    const [activeTab, setActiveTab] = useState(tabsSalaryComponents[0]);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        if(!listEarning){
            const access_token = localStorage.getItem("accessToken");
            fetchSalaryComponent(access_token, "earning");
        }
    }, [listEarning]);
    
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
    return (
        <div className="w-full h-full flex-col flex items-start justify-start relative">
            <HeaderReusable title="Salary Components" tabs={tabsSalaryComponents} activeTab={activeTab} setActiveTab={setActiveTab} needTabs={true} isAddData={true} addDataTitle="Add Component" setShowForm={handleShowForm} />

            <>
                <TableReusable dataHeaders={salaryComponentHeaders} dataTable={listEarning?.list} tableFor={activeTab} handleEdit={handleEdit} handleDelete={handleDelete} />
                <div className="w-full absolute bottom-5 flex items-center justify-end">
                    <PaginationPages totalPages={listEarning?.totalPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
                </div>
            </>
        </div>
    );
}

export default SalaryComponentsDisplayTable;
  