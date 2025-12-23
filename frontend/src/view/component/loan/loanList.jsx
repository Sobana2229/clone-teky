import { ArrowDown, CaretDown, DotsThree, Funnel, Info, WarningCircle, X, ArrowLeft } from "@phosphor-icons/react";
import FilterPage from "../filterPage";
import LoanForm from "./loanForm";
import { useEffect, useState } from "react";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import TableReusable from "../setting/tableReusable";
import { loanHeaders, advanceSalaryHeaders } from "../../../../data/dummy";
import PaginationPages from "../paginations";
import LoanDetail from "./loanDetail";
import Modal from "react-modal";
import FormModal from "../formModal";

function LoanList({ isAdvance, loanNameUuid, loanName, onBack, showDetail, setShowDetail, setSelectedLoanData, activeSection, handleAddLoan}) {
  const { getLoan, loanData, loanDataByUuid, getLoanByUuid } = loanStoreManagements();
  const [showFormLoans, setShowFormLoans] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [tempUuid, setTempUuid] = useState("");
  const [isUpdate, setIsUpdate] = useState(false);
  const [showModalRecordPayment, setShowModalRecordPayment] = useState(false);
  const [modalPauseLoans, setModalPauseLoans] = useState(false);
  const [selectedLoanForAction, setSelectedLoanForAction] = useState(null);
// rows per page (same as summary card)
const [rowsPerPage, setRowsPerPage] = useState(10);

// pagination calculations
const totalRecords = loanData?.list?.length || 0;


const totalPages = Math.max(
  1,
  Math.ceil(totalRecords / rowsPerPage)
);

const safeCurrentPage = Math.min(currentPage, totalPages);

const startIndex =
  totalRecords === 0
    ? 0
    : (safeCurrentPage - 1) * rowsPerPage + 1;

const endIndexExclusive = Math.min(
  safeCurrentPage * rowsPerPage,
  totalRecords
);

  // Dynamic initial filter berdasarkan props
  const [filter, setFilter] = useState({
    employeeUuid: "",
    isSalaryAdvance: isAdvance !== null && isAdvance !== undefined ? isAdvance : "",
    loanNameUuid: loanNameUuid || "",
    status: "",
    loanNumber: "",
  });
  
  // Update filter when props change
  useEffect(() => {
    setFilter(prev => ({
      ...prev,
      isSalaryAdvance: isAdvance !== null && isAdvance !== undefined ? isAdvance : prev.isSalaryAdvance,
      loanNameUuid: loanNameUuid || prev.loanNameUuid,
    }));
  }, [isAdvance, loanNameUuid]);

  // Initial fetch dengan dynamic params
  useEffect(() => {
    const params = buildFetchParams();
    const access_token = localStorage.getItem("accessToken");
    getLoan(access_token, "loan", params);
  }, [isAdvance, loanNameUuid]);

  // Filter-based fetch
  useEffect(() => {
    const params = buildFetchParams();
    const access_token = localStorage.getItem("accessToken");
    getLoan(access_token, "loan", params);
  }, [filter, currentPage, isAdvance, loanNameUuid]);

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
      // Jika isAdvance di-set dari props, gunakan itu (convert boolean to string for query param)
      params.isSalaryAdvance = isAdvance === true ? 'true' : 'false';
    } else if (filter.isSalaryAdvance !== null && filter.isSalaryAdvance !== undefined && filter.isSalaryAdvance !== "") {
      // Jika ada filter manual dari user
      params.isSalaryAdvance = filter.isSalaryAdvance === true || filter.isSalaryAdvance === 'true' ? 'true' : 'false';
    }

    // Handle loanNameUuid filtering
    if (loanNameUuid) {
      // Jika loanNameUuid di-set dari props (specific loan type)
      params.loanNameUuid = loanNameUuid;
    } else if (filter.loanNameUuid) {
      // Jika ada filter manual dari user
      params.loanNameUuid = filter.loanNameUuid;
    }

    // Handle status filtering
    if (filter.status) {
      params.status = filter.status;
    }

    // Handle loanNumber filtering
    if (filter.loanNumber) {
      params.loanNumber = filter.loanNumber;
    }

    return params;
  };

  const handleView = async (uuid, item, type) => {
    setTempUuid(uuid);
    const access_token = localStorage.getItem("accessToken");
    await getLoanByUuid(access_token, uuid)
    setShowDetail(true);
  }



 const handleShowForm = () => {
  setShowFormLoans(!showFormLoans);
  if (!showFormLoans) {
    // When opening the form
    setShowDetail(false);
  } else {
    // When closing the form
    setIsUpdate(false);
    setTempUuid("");
  }
}

const handleBackToList = () => {
  setShowDetail(false);
  setShowFormLoans(false);
};

  const handleEditLoan = async (loanUuid) => {
    setTempUuid(loanUuid);
    const access_token = localStorage.getItem("accessToken");
    await getLoanByUuid(access_token, loanUuid);
    setIsUpdate(true);
    setShowFormLoans(true);
  };

  const handleRecordPayment = async (loanUuid) => {
    setTempUuid(loanUuid);
    const access_token = localStorage.getItem("accessToken");
    await getLoanByUuid(access_token, loanUuid);
    setSelectedLoanForAction(loanDataByUuid);
    setShowModalRecordPayment(true);
  };

  const handlePauseLoan = async (loanUuid) => {
    setTempUuid(loanUuid);
    const access_token = localStorage.getItem("accessToken");
    await getLoanByUuid(access_token, loanUuid);
    setSelectedLoanForAction(loanDataByUuid);
    setModalPauseLoans(true);
  };

  return (
    <div className="w-full h-full bg-white rounded-xl flex flex-col">

      {showDetail ? (
        <LoanDetail 
          setShowDetail={setShowDetail} 
          setShowFormLoans={handleShowForm} 
          data={loanDataByUuid} 
          dataList={loanData?.list} 
          tempUuid={tempUuid} 
          handleView={handleView} 
          setIsUpdate={setIsUpdate}
          setSelectedLoanData={setSelectedLoanData}
          isAdvance={isAdvance}
          loanNameUuid={loanNameUuid}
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
              activeSection={activeSection || (isAdvance ? 'advance-salary' : 'loans')}
              handleAddData={handleAddLoan}
            />

            <div className="w-full px-10 py-2">
           <div className="w-full h-[700px] bg-white relative overflow-hidden rounded-xl">

                <TableReusable 
                  dataHeaders={isAdvance ? advanceSalaryHeaders : loanHeaders} 
                  dataTable={loanData?.list} 
                  tableFor="loans" 
                  handleView={handleView}
                  handleEditLoan={handleEditLoan}
                  handleRecordPayment={handleRecordPayment}
                  handlePauseLoan={handlePauseLoan}
                />
                 </div>
            </div>
                <div className="w-full absolute bottom-0 left-0 z-10 flex items-center justify-between px-10 py-4 bg-white border-t">

  {/* Rows per page */}
  <div className="flex items-center gap-3 text-sm text-gray-500">
    <span>Showing</span>
    <select
      value={rowsPerPage}
      onChange={(e) => {
        setRowsPerPage(Number(e.target.value));
        setCurrentPage(1);
      }}
      className="border rounded-md px-2 py-1 bg-white text-gray-800"
    >
      {[10, 25, 50, 100].map((n) => (
        <option key={n} value={n}>{n}</option>
      ))}
    </select>
  </div>

  {/* Info text */}
  <span className="text-sm text-gray-500">
    Showing {startIndex} to {endIndexExclusive} out of {totalRecords} records
  </span>

  {/* Pagination buttons */}
  <PaginationPages
    totalPages={totalPages}
    currentPage={safeCurrentPage}
    setCurrentPage={setCurrentPage}
  />
</div>

             
          </>
        ) : (
          <div className="w-full p-5">
           <LoanForm 
  setShowForm={handleShowForm} 
  isAdvance={isAdvance}
  data={loanDataByUuid} 
  isUpdate={isUpdate}
  setIsUpdate={setIsUpdate}
  setShowDetail={setShowDetail}
  setSelectedLoanData={setSelectedLoanData}
/>
          </div>
        )
      )}
      <Modal
        isOpen={showModalRecordPayment}
        contentLabel="Full Screen Modal"
        ariaHideApp={false}
        style={{
          overlay: {
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            zIndex: 1000,
          },
          content: {
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            border: "none",
            backgroundColor: "transparent",
            padding: 0,
            margin: 0,
            overflow: "hidden",
          },
        }}>
        <FormModal
          setShowModal={setShowModalRecordPayment} 
          formFor="recordPaymentLoan"
          titleForm="Record Repayment"
          data={loanDataByUuid}
        />
      </Modal>

      <Modal
        isOpen={modalPauseLoans}
        contentLabel="Full Screen Modal"
        ariaHideApp={false}
        style={{
          overlay: {
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            zIndex: 1000,
          },
          content: {
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            border: "none",
            backgroundColor: "transparent",
            padding: 0,
            margin: 0,
            overflow: "hidden",
          },
        }}>
        <FormModal
          setShowModal={setModalPauseLoans} 
          formFor="pauseLoans"
          titleForm="pauseLoans"
          data={tempUuid}
        />
      </Modal>
    </div>
  );
}

export default LoanList;