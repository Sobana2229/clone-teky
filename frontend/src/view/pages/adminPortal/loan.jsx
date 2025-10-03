import { ArrowDown, CaretDown, DotsThree, Funnel, Info, WarningCircle, X } from "@phosphor-icons/react";
import FilterPage from "../../component/filterPage";
import LoanForm from "../../component/loan/loanForm";
import { useEffect, useState } from "react";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import TableReusable from "../../component/setting/tableReusable";
import { loanHeaders } from "../../../../data/dummy";
import PaginationPages from "../../component/paginations";
import LoanDetail from "../../component/loan/loanDetail";

function LoanPages() {
  const { getLoan, loanData, loanDataByUuid, getLoanByUuid } = loanStoreManagements();
  const [showFormLoans, setShowFormLoans] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [tempUuid, setTempUuid] = useState("");
  const [filter, setFilter] = useState({
    employeeUuid: "",
    isSalaryAdvance: "",
  });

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

  useEffect(() => {
    const params = {
      limit: 10, 
      page: currentPage,
      employeeUuid: filter?.employeeUuid,
      isSalaryAdvance: filter?.isSalaryAdvance,
    };
    const access_token = localStorage.getItem("accessToken");
    getLoan(access_token, "loan", params);
  }, [filter, currentPage]);

  const addLoans = () => {
    setShowFormLoans(!showFormLoans)
  }

  const handleView = async (uuid, item, type) => {
    setTempUuid(uuid);
    const access_token = localStorage.getItem("accessToken");
    await getLoanByUuid(access_token, uuid)
    setShowDetail(true);
  }

  const handleShowForm = () => {
    setShowFormLoans(!showFormLoans);
    setShowDetail(false);
  }
  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start pt-12 relative bg-gray-td-100`}>
      {showDetail ? (
        <LoanDetail setShowDetail={setShowDetail} setShowFormLoans={handleShowForm} data={loanDataByUuid} dataList={loanData?.list} tempUuid={tempUuid} handleView={handleView} />
      ) : (
        !showFormLoans ? (
          <>
            <FilterPage filterFor={"Loans"} addData={addLoans} onlyAll={true} setFilter={setFilter} filter={filter} isAll={true} />
            <div className="w-full px-10 py-2">
              <div className="w-full h-[700px] bg-white relative overflow-y-auto rounded-xl overflow-hidden">
                <TableReusable dataHeaders={loanHeaders} dataTable={loanData?.list} tableFor="loans" handleView={handleView} />
                <div className="w-full absolute bottom-5 flex items-center justify-end">
                  <PaginationPages totalPages={loanData?.totalPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full p-5">
            <LoanForm setShowForm={handleShowForm} />
          </div>
        )
      )}
    </div>
  );
}

export default LoanPages;