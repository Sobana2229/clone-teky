import { ArrowDown, CaretDown, DotsThree, Funnel, Info, WarningCircle, X, ArrowLeft } from "@phosphor-icons/react";
import FilterPage from "../filterPage";
import LoanForm from "./loanForm";
import { useEffect, useState } from "react";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import TableReusable from "../setting/tableReusable";
import { loanHeaders } from "../../../../data/dummy";
import PaginationPages from "../paginations";
import LoanDetail from "./loanDetail";

function LoanList({ isAdvance, loanNameUuid, loanName, onBack }) {
  const { getLoan, loanData, loanDataByUuid, getLoanByUuid } = loanStoreManagements();
  const [showFormLoans, setShowFormLoans] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [tempUuid, setTempUuid] = useState("");
  
  // Dynamic initial filter berdasarkan props
  const [filter, setFilter] = useState({
    employeeUuid: "",
    isSalaryAdvance: isAdvance,
    loanNameUuid: loanNameUuid || "",
  });

  // Initial fetch dengan dynamic params
  useEffect(() => {
    const params = buildFetchParams();
    const access_token = localStorage.getItem("accessToken");
    getLoan(access_token, "loan", params);
  }, []);

  // Filter-based fetch
  useEffect(() => {
    const params = buildFetchParams();
    const access_token = localStorage.getItem("accessToken");
    getLoan(access_token, "loan", params);
  }, [filter, currentPage]);

  // Helper function untuk build fetch parameters
  const buildFetchParams = () => {
    const params = {
      limit: 10,
      page: currentPage,
    };

    // Add filters berdasarkan kondisi
    if (filter.employeeUuid) {
      params.employeeUuid = filter.employeeUuid;
    }

    // Handle isSalaryAdvance filtering
    if (isAdvance !== null && isAdvance !== undefined) {
      // Jika isAdvance di-set dari props, gunakan itu
      params.isSalaryAdvance = isAdvance;
    } else if (filter.isSalaryAdvance !== null && filter.isSalaryAdvance !== undefined && filter.isSalaryAdvance !== "") {
      // Jika ada filter manual dari user
      params.isSalaryAdvance = filter.isSalaryAdvance;
    }

    // Handle loanNameUuid filtering
    if (loanNameUuid) {
      // Jika loanNameUuid di-set dari props (specific loan type)
      params.loanNameUuid = loanNameUuid;
    } else if (filter.loanNameUuid) {
      // Jika ada filter manual dari user
      params.loanNameUuid = filter.loanNameUuid;
    }

    return params;
  };

  const addLoans = () => {
    setShowFormLoans(!showFormLoans);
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

  const handleBack = () => {
    if (onBack) {
      onBack();
    }
  }

  // Dynamic title berdasarkan context
  const getTitle = () => {
    if (loanName) {
      return loanName; // "All Loans", "All Advance Salary", "Bike Loan", etc.
    }
    
    if (isAdvance === true) {
      return "Advance Salary";
    } else if (isAdvance === false) {
      return "Loans";
    }
    
    return "All Loans & Advance Salary";
  };

  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start relative bg-gray-td-100`}>
      {showDetail ? (
        <LoanDetail 
          setShowDetail={setShowDetail} 
          setShowFormLoans={handleShowForm} 
          data={loanDataByUuid} 
          dataList={loanData?.list} 
          tempUuid={tempUuid} 
          handleView={handleView} 
        />
      ) : (
        !showFormLoans ? (
          <>
            <FilterPage 
              filterFor={"Loans"} 
              onlyAll={true} 
              setFilter={setFilter} 
              filter={filter} 
              isAll={true} 
              isHeader={false}
            />

            <div className="w-full px-10 py-2">
              <div className="w-full h-[700px] bg-white relative overflow-y-auto rounded-xl overflow-hidden">
                <TableReusable 
                  dataHeaders={loanHeaders} 
                  dataTable={loanData?.list} 
                  tableFor="loans" 
                  handleView={handleView} 
                />
                <div className="w-full absolute bottom-5 flex items-center justify-end">
                  <PaginationPages 
                    totalPages={loanData?.totalPage} 
                    currentPage={currentPage} 
                    setCurrentPage={setCurrentPage} 
                  />
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full p-5">
            <LoanForm 
              setShowForm={handleShowForm} 
              isAdvance={isAdvance}
              loanType={isAdvance ? "advance-salary" : "loans"}
            />
          </div>
        )
      )}
    </div>
  );
}

export default LoanList;