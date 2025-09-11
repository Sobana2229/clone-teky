import { useState } from "react";
import { payRundummyData, payRunHeaders, tabsPayRuns } from "../../../../data/dummy";
import HeaderReusable from "../../component/setting/headerReusable";
import RunPayroll from "../../component/payruns/runPayroll";
import TableReusable from "../../component/setting/tableReusable";
import PaginationPages from "../../component/paginations";
import FormPayRuns from "../../component/payruns/formPayRuns";
import payrunStoreManagements from "../../../store/tdPayroll/payrun";
import { useEffect } from "react";

function PayRuns() {
  const { getPayrunData, payrunDataHistory } = payrunStoreManagements();
  const [activeTab, setActiveTab] = useState(tabsPayRuns[0]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if(!payrunDataHistory){
      const params = {
        limit: 10, 
        page: currentPage,
      };
      const access_token = localStorage.getItem("accessToken");
      getPayrunData(access_token, params, "history");
    }
  }, [currentPage])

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
                <TableReusable dataHeaders={payRunHeaders} dataTable={payrunDataHistory?.list} tableFor={"payrollHistory"} />
                <div className="w-full absolute bottom-5 flex items-center justify-end">
                  <PaginationPages totalPages={payrunDataHistory?.totalPage} currentPage={currentPage} setCurrentPage={setCurrentPage} />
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