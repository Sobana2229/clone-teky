import { CaretLeft, DotsThree } from "@phosphor-icons/react";
import { tabOverviewEmployees } from "../../../../../data/dummy";
import { useEffect, useState } from "react";
import TabNavigation from "../../../component/setting/tabNavigation";
import InvestmentEmployeeDetail from "./investmentEmployeeDetail";
import LoanEmployeeDetail from "./loanEmployeeDetail";
import SalaryEmployeeDetail from "./salaryEmployeeDetail";
import PayAndSlipEmployeeDetail from "./payAndSlipEmployeeDetail";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import LoadingIcon from "../../../component/loadingIcon";
import ShiftEmployeeDetail from "./shiftEmployeeDetail";
import employeeStoreManagements from "../../../../store/tdPayroll/employee";
import OverviewEmployeePages from "./overviewEmployeePages";
import payrunStoreManagements from "../../../../store/tdPayroll/payrun";
import AttendanceEmployeeDetail from "./attendanceEmployeeDetail";

function DetailEmployeePages() {
  const { activeTab: activeTabPayrun, changeActiveTab } = payrunStoreManagements();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(tabOverviewEmployees[0]);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const { fetchEmployeePersonalDetail, dataEmployeePersonalDetail } = employeeStoreManagements();

  useEffect(() => {
    if(activeTabPayrun){
      setActiveTab(tabOverviewEmployees[activeTabPayrun]);
      changeActiveTab(false);
    }
  }, [activeTabPayrun]);

  useEffect(() => {
    const access_token = localStorage.getItem("accessToken");
    setLoading(true);
    fetchEmployeePersonalDetail(access_token, id)
      .finally(() => setLoading(false));
  }, [id, activeTabPayrun]);
  
  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start pt-12`}>
      <div className="w-full px-10 py-5 flex items-center justify-between">
        <div className="w-full flex items-center justify-between">
          <button onClick={() => navigate(`/employees`)} className="flex items-center justify-start space-x-3">
            <div className="w-7 h-7 rounded-full bg-[#EBF1FB] flex items-center justify-center text-[#2C75D1] font-extrabold text-xl">
              <CaretLeft />
            </div>
            <h1 className="text-xl">{dataEmployeePersonalDetail?.Employee?.firstName} {dataEmployeePersonalDetail?.Employee?.middleName} {dataEmployeePersonalDetail?.Employee?.lastName}</h1>
          </button>
          <button><DotsThree /></button>
        </div>
      </div>
      <div className="w-full px-10 border-b-[1px]">
        <TabNavigation tabs={tabOverviewEmployees} activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      {loading ? 
      (
        <div className="w-full h-full flex items-center justify-center">
          <div className="h-20 w-20">
            <LoadingIcon color="#3F8DFB" />
          </div>
        </div>
      ):(
        <>
          {activeTab === "Overview" && <OverviewEmployeePages dataEmployeePersonalDetail={dataEmployeePersonalDetail} />}
          {activeTab === "Salary Details" && <SalaryEmployeeDetail />}
          {activeTab === "Investments" && <InvestmentEmployeeDetail />}
          {activeTab === "Payslips & Forms" && <PayAndSlipEmployeeDetail />}
          {activeTab === "Attendance" && <AttendanceEmployeeDetail dataEmployeePersonalDetail={dataEmployeePersonalDetail} />}
          {activeTab === "Loans" && <LoanEmployeeDetail dataEmployeePersonalDetail={dataEmployeePersonalDetail} />}
          {activeTab === "Shift" && <ShiftEmployeeDetail />}
        </>
      )}
    </div>
  );
}

export default DetailEmployeePages;