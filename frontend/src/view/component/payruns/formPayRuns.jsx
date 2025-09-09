import { TimerIcon } from "@phosphor-icons/react";
import HeaderReusable from "../setting/headerReusable";
import { useState } from "react";
import { payRunEmployeedummyData, payRunEmployeeHeaders } from "../../../../data/dummy";
import TableReusable from "../setting/tableReusable";
import PaginationPages from "../paginations";
import FormPayRunEmployeeDetail from "./form/formPayRunEmployeeDetail";
import Modal from "react-modal";
import FormModal from "../formModal";

function FormPayRuns({ handleBack }) {
  const [activeTab, setActiveTab] = useState("Employee Summary");
  const [currentPageEmployeeSummary, setCurrentPageEmployeeSummary] = useState(1);
  const [showDetail, setShowDetail] = useState(false);
  const [showModalApproval, setShowModalApproval] = useState(false);
  const [showModalRecord, setShowModalRecord] = useState(false);

  const formatCurrency = (amount) => {
    return `₹${amount.toFixed(2)}`;
  };
  const totalPayrollCost = payRunEmployeedummyData.reduce((sum, emp) => sum + emp.grossPay, 0);
  const totalNetPay = payRunEmployeedummyData.reduce((sum, emp) => sum + emp.netPay, 0);
  const totalBenefits = payRunEmployeedummyData.reduce((sum, emp) => sum + emp.benefits, 0);

  const handleView = async (uuid, item, type) => {
    console.log(uuid);
    setShowDetail(!showDetail);
  }

  const handleShowModal = () => {
    // setShowModalApproval(true);
    setShowModalRecord(true);
  }

  return (
    <div className="w-full h-full flex-col overflow-x-hidden flex items-start justify-start relative bg-white">
      <HeaderReusable title="Regular Payroll" handleBack={handleBack} status={"Draft"} isAddData={true} addDataTitle="Approve Payroll" handleShowModal={handleShowModal} />
      {/* Pending Tasks Section */}
      <div className="w-full bg-orange-50 p-5 flex items-center justify-between">
        <div className="h-full flex items-start justify-start space-x-2">
          <div className="bg-orange-100 rounded-full p-1">
            <TimerIcon className="text-orange-600" />
          </div>
          <div>
            <span className="font-medium">PENDING TASKS</span>
            <p className="text-sm mt-1">
              2 Employee(s) PAN details are not found.
            </p>
          </div>
        </div>
        <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">
          View Employees
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="w-1/2 p-5 flex space-x-2">
        {/* Payroll Summary */}
        <div className="p-5 rounded-md bg-gray-300">
          <div className="space-y-5">
            <div className="text-sm flex space-x-3">
              <p>Period: <span className="font-medium">September 2025</span></p>
              <div className="border-s ps-3 border-gray-500">
                <p>30 Base Days</p>
              </div>
            </div>
            <div className="flex space-x-5">
              <div className="space-y-2">
                <div className="text-2xl font-semibold">{formatCurrency(totalPayrollCost)}</div>
                <div className="text-sm text-gray-600">PAYROLL COST</div>
              </div>

              <div className="space-y-2">
                <div className="text-2xl font-semibold">{formatCurrency(totalNetPay)}</div>
                <div className="text-sm text-gray-600">TOTAL NET PAY</div>
              </div>
            </div>
          </div>
        </div>

        {/* Pay Day & Employee Count */}
        <div className="bg-white py-5 px-7 rounded-md border">
          <div className="text-center space-y-2">
            <div className="text-sm">PAY DAY</div>
            <div className="text-3xl font-light">01</div>
            <div className="text-sm">OCT, 2025</div>
            <div className="text-sm font-normal border-t pt-2">2 Employees</div>
          </div>
        </div>

        {/* Taxes & Deductions */}
        <div className="p-5 space-y-2">
          <h3 className="font-medium text-gray-400">Taxes & Deductions</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-400">Taxes</span>
              <span className="font-normal">₹0.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Benefits</span>
              <span className="font-normal">{formatCurrency(totalBenefits)}</span>
            </div>
            <div className="w-[200px] flex justify-between">
              <span className="font-normal">Total Deductions</span>
              <span className="font-normal">₹0.00</span>
            </div>
          </div>
        </div>
      </div>

      {/* tables */}
      <div className="w-full flex flex-col">
        {/* Tabs */}
        <div className="border-b ">
          <nav className="flex space-x-8 px-6">
            {["Employee Summary", "Taxes & Deductions", "Overall Insights"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </div>
      {activeTab === "Employee Summary" && (
        <>
          <TableReusable dataHeaders={payRunEmployeeHeaders} dataTable={payRunEmployeedummyData} tableFor={"employeeSummary"} handleView={handleView} />
          <div className="w-full absolute bottom-5 flex items-center justify-end">
            <PaginationPages totalPages={10} currentPage={currentPageEmployeeSummary} setCurrentPage={setCurrentPageEmployeeSummary} />
          </div>
        </>
      )}

      <div className={`
          absolute top-0 right-0 h-full w-[500px] z-50 bg-white shadow-lg border-l
          transform transition-transform duration-300 ease-in-out
          ${showDetail ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <FormPayRunEmployeeDetail handleView={handleView} />
      </div>

      <Modal
        isOpen={showModalApproval}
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
          setShowModal={setShowModalApproval} 
          formFor={"approvePayroll"}
          titleForm={"Approve Payroll"}
        />
      </Modal>

      <Modal
        isOpen={showModalRecord}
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
          setShowModal={setShowModalRecord} 
          formFor={"recordPayment"}
          titleForm={"Record Payment"}
        />
      </Modal>
    </div>
  );
}

export default FormPayRuns;
