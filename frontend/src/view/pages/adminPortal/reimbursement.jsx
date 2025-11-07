import { useEffect, useState } from "react";
import reimbursementStoreManagements from "../../../store/tdPayroll/approval/reimbursement";
import PaginationPages from "../../component/paginations";
import TableReusable from "../../component/setting/tableReusable";
import HeaderReusable from "../../component/setting/headerReusable";
import { reimbursementEmployeeApprovalHeaders } from "../../../../data/dummy";
import { toast } from "react-toastify";
import { CustomToast } from "../../component/customToast";
import authStoreManagements from "../../../store/tdPayroll/auth";
import { checkPermission } from "../../../../helper/globalHelper";
import FilterPage from "../../component/filterPage";
import { useNavigate } from "react-router-dom";

const styles = {
  tableWrapper: {
    width: "100%",
    height: "100%",
    padding: "0 40px 40px 40px",
  }
};

function Reimbursement() {
  const navigate = useNavigate();
  const {
    getReimbursementEmployeeList,
    reimbursementEmployeeList,
    loading,
    modifyReimbursementEmployee
  } = reimbursementStoreManagements();

  const [currentPage, setCurrentPage] = useState(1);
  const { user } = authStoreManagements();

  const [filter, setFilter] = useState({
    period: "",
    employeeUuid: "",
  });

  useEffect(() => {
    const access_token = localStorage.getItem("accessToken");

    if(!reimbursementEmployeeList){
      getReimbursementEmployeeList(access_token, 'reimbursement');
    }
    else if (filter.employeeUuid || filter.period) {
      const params = {
        ...filter,
        page: currentPage,
      };

      getReimbursementEmployeeList(access_token, 'reimbursement', params);
    }
  }, [filter, currentPage]);

  const handleEdit = async (uuid, type, amountApproved) => {
    const access_token = localStorage.getItem("accessToken");
    const payload = amountApproved !== undefined && amountApproved !== null
      ? { amountApproved }
      : {};
    const response = await modifyReimbursementEmployee(access_token, uuid, type, payload);
    if(response){
      await getReimbursementEmployeeList(access_token, 'reimbursement');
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
  
  const addReimbursement = () => {
    navigate("/add-reimbursements");
  }

  return (
    <div 
      className="
        w-full 
        h-full 
        flex-col 
        flex 
        items-start 
        justify-start 
        bg-gray-td-100"
    >
      {checkPermission(user, "Reimbursements", "View") ? (
        <>
          <HeaderReusable title={'Reimbursement Approval'} />
          
          {/* FILTER BAR */}
          <FilterPage 
            filterFor="claims" 
            addData={addReimbursement} 
            setFilter={setFilter} 
            filter={filter} 
          />

          {/* TABLE */}
          <div style={styles.tableWrapper}>
            <TableReusable
              dataHeaders={reimbursementEmployeeApprovalHeaders}
              dataTable={reimbursementEmployeeList?.list}
              tableFor={"reimbursementEmployeeApproval"}
              handleEdit={handleEdit}
            />
          </div>

          {/* PAGINATION */}
          <div className="w-full absolute bottom-5 flex items-center justify-end">
            <PaginationPages 
              totalPages={reimbursementEmployeeList?.totalPage} 
              currentPage={currentPage} 
              setCurrentPage={setCurrentPage} 
            />
          </div>
        </>
      ) : (
        <p>No data available</p>
      )}
    </div>
  );
}


export default Reimbursement;