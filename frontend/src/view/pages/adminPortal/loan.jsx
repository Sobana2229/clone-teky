import { ArrowDown, CaretDown, DotsThree, Funnel, Info, WarningCircle, X } from "@phosphor-icons/react";
import FilterPage from "../../component/filterPage";
import LoanForm from "../../component/loan/loanForm";
import { useEffect, useState } from "react";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import TableReusable from "../../component/setting/tableReusable";
import { loanHeaders } from "../../../../data/dummy";

function LoanPages() {
  const { getLoan, loanData } = loanStoreManagements();
  const [showFormLoans, setShowFormLoans] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if(!loanData){
      const params = {
        limit: 10, 
        page: currentPage,
      };
      const access_token = localStorage.getItem("accessToken");
      getLoan(access_token, "loan", params);
    }
  }, []);

  const addLoans = () => {
    setShowFormLoans(!showFormLoans)
  }
  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start pt-12`}>
      {!showFormLoans ? (
        <>
          <FilterPage filterFor={"Loans"} addData={addLoans} />
          <TableReusable dataHeaders={loanHeaders} dataTable={loanData?.list} tableFor="loans"/>
        </>
      ) : (
        <LoanForm setShowForm={setShowFormLoans} />
      )}
    </div>
  );
}

export default LoanPages;