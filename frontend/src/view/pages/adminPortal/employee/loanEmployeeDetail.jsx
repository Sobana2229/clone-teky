import { useEffect } from "react";
import employeeStoreManagements from "../../../../store/tdPayroll/employee";
import LoanEmployeePortal from "../../employee-portal/loanEmployeePortal";
import { useParams } from "react-router-dom";

function LoanEmployeeDetail({}) {
  const { fetchEmployeePersonalDetail, dataEmployeePersonalDetail } = employeeStoreManagements();
  const { id } = useParams();
  useEffect(() => {
    const access_token = localStorage.getItem("accessToken");
    fetchEmployeePersonalDetail(access_token, id);
  }, [id]);
  return (
    <LoanEmployeePortal employeeUuid={dataEmployeePersonalDetail?.Employee?.uuid} />
  );
}

export default LoanEmployeeDetail;