import { DotsThree } from "@phosphor-icons/react";
import { tabOverviewEmployees } from "../../../../data/dummy";
import { useState } from "react";
import TabNavigation from "../../component/setting/tabNavigation";
import OverviewEmployeePages from "./overviewEmployeePages";
import InvestmentEmployeeDetail from "./investmentEmployeeDetail";
import LoanEmployeeDetail from "./loanEmployeeDetail";
import SalaryEmployeeDetail from "./salaryEmployeeDetail";
import PayAndSlipEmployeeDetail from "./payAndSlipEmployeeDetail";

function DetailEmployeePages() {
  const [activeTab, setActiveTab] = useState(tabOverviewEmployees[0]);
  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start pt-12`}>
      <div className="w-full px-10 py-5 flex items-center justify-between">
        <div className="w-full flex items-center justify-between">
          <button>employee</button>
          <button><DotsThree /></button>
        </div>
      </div>
      <div className="w-full px-10 border-b-[1px]">
        <TabNavigation tabs={tabOverviewEmployees} activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      {activeTab === "Overview" && <OverviewEmployeePages />}
      {activeTab === "Salary Details" && <SalaryEmployeeDetail />}
      {activeTab === "Investments" && <InvestmentEmployeeDetail />}
      {activeTab === "Payslips & Forms" && <PayAndSlipEmployeeDetail />}
      {activeTab === "Loans" && <LoanEmployeeDetail />}
    </div>
  );
}

export default DetailEmployeePages;