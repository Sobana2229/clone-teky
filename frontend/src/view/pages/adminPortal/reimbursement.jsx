import { useEffect, useState } from "react";
import reimbursementStoreManagements from "../../../store/tdPayroll/approval/reimbursement";
import PaginationPages from "../../component/paginations";
import TableReusable from "../../component/setting/tableReusable";
import HeaderReusable from "../../component/setting/headerReusable";
import { reimbursementEmployeeApprovalHeaders } from "../../../../data/dummy";
import { toast } from "react-toastify";
import { CustomToast } from "../../component/customToast";

function Reimbursement() {
  const { getReimbursementEmployeeList, reimbursementEmployeeList, loading, modifyReimbursementEmployee } = reimbursementStoreManagements();
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if(!reimbursementEmployeeList){
      const access_token = localStorage.getItem("accessToken");
      getReimbursementEmployeeList(access_token, 'reimbursement');
    }
  }, []);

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
  
  return (
    <div className="w-full h-full flex-col flex items-start justify-start">
      <HeaderReusable title={'Reimbursement Approval'} />
        <>
          <TableReusable 
            dataHeaders={reimbursementEmployeeApprovalHeaders} 
            dataTable={reimbursementEmployeeList?.list}
            tableFor={"reimbursementEmployeeApproval"} 
            handleEdit={handleEdit}
          />
          <div className="w-full absolute bottom-5 flex items-center justify-end">
            <PaginationPages 
              totalPages={reimbursementEmployeeList?.totalPage} 
              currentPage={currentPage} 
              setCurrentPage={setCurrentPage} 
            />
          </div>
        </>
    </div>
  );
}

export default Reimbursement;