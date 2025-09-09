import { useState } from "react";
import { payRundummyData, payRunHeaders, tabsPayRuns } from "../../../../data/dummy";
import HeaderReusable from "../../component/setting/headerReusable";
import RunPayroll from "../../component/payruns/runPayroll";
import TableReusable from "../../component/setting/tableReusable";
import PaginationPages from "../../component/paginations";
import FormPayRuns from "../../component/payruns/formPayRuns";

function PayRuns() {
  const [activeTab, setActiveTab] = useState(tabsPayRuns[0]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

  const handleBack = () => {
    setShowForm(false);
  }
  return (
    <div className="w-full h-full flex-col flex items-start justify-start relative">
      <div className="w-full h-full pt-12">
        {!showForm ? (
          <>
            <HeaderReusable title="Pay Runs" tabs={tabsPayRuns} activeTab={activeTab} setActiveTab={setActiveTab} needTabs={true}/>
            {activeTab === "Run Payroll" && (
              <RunPayroll setShowForm={setShowForm} />
            )}
            {activeTab === "Payroll History" && (
              <>
                <TableReusable dataHeaders={payRunHeaders} dataTable={payRundummyData} tableFor={"payrollHistory"} />
                <div className="w-full absolute bottom-5 flex items-center justify-end">
                  <PaginationPages totalPages={10} currentPage={currentPage} setCurrentPage={setCurrentPage} />
                </div>
              </>
            )}
          </>
        ) :(
          <FormPayRuns handleBack={handleBack} />
        )}
      </div>
    </div>
  );
}

export default PayRuns;