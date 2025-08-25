import { useEffect, useState } from "react";
import { salaryComponentHeaders, tabsSalaryComponents } from "../../../../../data/dummy";
import HeaderReusable from "../headerReusable";
import TableReusable from "../tableReusable";
import PaginationPages from "../../paginations";
import salaryComponentStoreManagements from "../../../../store/tdPayroll/setting/salaryComponent";

function SalaryComponentsDisplayTable({setShowForm}) {
    const { fetchSalaryComponent, listEarning } = salaryComponentStoreManagements();
    const [activeTab, setActiveTab] = useState(tabsSalaryComponents[0]);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        if(!listEarning){
            const access_token = localStorage.getItem("accessToken");
            fetchSalaryComponent(access_token, "earning");
        }
    }, [listEarning]);
    
    const handleEdit = async (uuid) => {
        // setModalDepartement(true);
        // setIsUpdate(true);
        // setTempUuid(uuid);
        // const access_token = localStorage.getItem("accessToken");
        // const response = await fetchOrganizationSetting("departement", access_token, false, uuid);
        // if(response){ 
        //     setFormData({
        //         name: response?.name,
        //         departmentCode: response?.departmentCode,
        //         description: response?.description,
        //     });
        // }
    }

    const handleDelete = async (uuid) => {
        // const access_token = localStorage.getItem("accessToken");
        // const response = await deleteOrganizationSetting("departement", access_token, uuid);
        // if(response){ 
        //     await fetchOrganizationSetting("departement", access_token, true);
        //     toast.success(response, {
        //         autoClose: 3000,
        //         closeButton: false,
        //         hideProgressBar: true,
        //         position: "top-center",
        //         theme: "colored"
        //     })
        // }
    }
    return (
        <div className="w-full h-full flex-col flex items-start justify-start relative">
            <HeaderReusable title="Salary Components" tabs={tabsSalaryComponents} activeTab={activeTab} setActiveTab={setActiveTab} needTabs={true} isAddData={true} addDataTitle="Add Component" setShowForm={setShowForm} />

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
  