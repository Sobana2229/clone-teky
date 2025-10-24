import { Briefcase, CalendarBlank, CaretDown, CaretLeft, CurrencyCircleDollar, DotsThree, ListChecks, PresentationChart, User, Wallet, X } from "@phosphor-icons/react";
import { tabOverviewEmployees } from "../../../../../data/dummy";
import { useEffect, useState } from "react";
import InvestmentEmployeeDetail from "./investmentEmployeeDetail";
import LoanEmployeeDetail from "./loanEmployeeDetail";
import SalaryEmployeeDetail from "./salaryEmployeeDetail";
import PayAndSlipEmployeeDetail from "./payAndSlipEmployeeDetail";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import LoadingIcon from "../../../component/loadingIcon";
import ShiftEmployeeDetail from "./shiftEmployeeDetail";
import employeeStoreManagements from "../../../../store/tdPayroll/employee";
import payrunStoreManagements from "../../../../store/tdPayroll/payrun";
import AttendanceEmployeeDetail from "./attendanceEmployeeDetail";
import PersonDetailPages from "./personDetailPages";
import OverviewEmployeePages from "./overviewEmployeePages";
import LeaveEmployeeDetail from "./LeaveEmployeeDetail";
import ShiftAttendanceEmployeeDetail from "./shiftAttendanceEmployeeDetail";


function DetailEmployeePages() {
  const { activeTab: activeTabPayrun, changeActiveTab } = payrunStoreManagements();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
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
  }, [id]);

  const tabOverviewEmployeesIcons = {
    "Overview": PresentationChart,
    "Personal Info": User,
    "Salary Details": CurrencyCircleDollar,
    "Payslips": Briefcase,
    "Leave": CalendarBlank,
    "Shift & Attendance": ListChecks,
    "Loans": Wallet
  };
  
  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start pt-12 bg-[#EAEAEA]`}>
      {/* Header */}
      <div className="w-full px-6 py-4 flex items-center justify-between border-b bg-white">
        <h1 className="text-2xl font-medium text-[#0F172A]">Personal Information</h1>
        <div className="flex items-center space-x-3">
          {/* Add Button with Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center space-x-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <span>Add</span>
              <CaretDown size={16} weight="bold" />
            </button>
            
            {/* Dropdown Menu - Optional */}
            {showDropdown && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  Add Option 1
                </button>
                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  Add Option 2
                </button>
              </div>
            )}
          </div>

          {/* Dots Menu Button */}
          <button 
            className="p-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors border"
          >
            <DotsThree size={20} weight="bold" />
          </button>

          {/* Close Button */}
          <button 
            onClick={() => navigate(`/employees`)}
            className="p-2.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors border"
          >
            <X size={20} weight="bold" />
          </button>
        </div>
      </div>

      {loading ? 
      (
        <div className="w-full h-full flex items-center justify-center">
          <div className="h-20 w-20">
            <LoadingIcon color="#3F8DFB" />
          </div>
        </div>
      ) : (
        <div className="flex w-full h-full overflow-hidden">
          {/* Sidebar Navigation */}
          <div className="w-80 bg-white border-r flex flex-col py-6">
            <h1 className="text-3xl font-medium text-[#0F172A] ps-6 pb-6">Employees</h1>
            <nav className="flex flex-col space-y-1 px-4">
              {tabOverviewEmployees.map((tab, index) => {
                const IconComponent = tabOverviewEmployeesIcons[tab];
                
                return (
                  <button
                    key={index}
                    onClick={() => setActiveTab(tab)}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors space-x-2 ${
                      activeTab === tab
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {IconComponent && <IconComponent size={20} />}
                    <p>{tab}</p>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === "Overview" && <OverviewEmployeePages />}
            {activeTab === "Personal Info" && <PersonDetailPages dataEmployeePersonalDetail={dataEmployeePersonalDetail} />}
            {activeTab === "Salary Details" && <SalaryEmployeeDetail />}
            {activeTab === "Investments" && <InvestmentEmployeeDetail />}
            {activeTab === "Payslips" && <PayAndSlipEmployeeDetail dataEmployeePersonalDetail={dataEmployeePersonalDetail}  />}
            {activeTab === "Leave" && <LeaveEmployeeDetail dataEmployeePersonalDetail={dataEmployeePersonalDetail}  />}
            {activeTab === "Shift & Attendance" && <ShiftAttendanceEmployeeDetail dataEmployeePersonalDetail={dataEmployeePersonalDetail} />}
            {activeTab === "Loans" && <LoanEmployeeDetail dataEmployeePersonalDetail={dataEmployeePersonalDetail} />}
          </div>
        </div>
      )}
    </div>
  );
}


export default DetailEmployeePages;
