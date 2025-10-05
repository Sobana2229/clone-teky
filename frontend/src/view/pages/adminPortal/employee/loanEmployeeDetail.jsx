import LoanEmployeePortal from "../../employee-portal/loanEmployeePortal";

function LoanEmployeeDetail({dataEmployeePersonalDetail}) {
  return (
    <LoanEmployeePortal employeeUuid={dataEmployeePersonalDetail?.Employee?.uuid} />
  );
}

export default LoanEmployeeDetail;