import { Dot, Info } from "@phosphor-icons/react";
import DocumentPayslipEmployeePortal from "../../../component/employeePortal/document/documentPayslipEmployeePortal";

function PayAndSlipEmployeeDetail({dataEmployeePersonalDetail}) {
  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start p-5`}>
      <div className="w-full bg-white p-5 px-10 rounded-xl space-y-10">
        <div className="w-full flex items-center justify-between">
          <div className="w-full flex space-x-10 items-center justify-start">
            <div className="h-32 w-32 rounded-3xl bg-[#EAF3FF] flex items-center justify-center">
              <span className="text-[60px] font-semibold text-blue-500">
                {dataEmployeePersonalDetail?.Employee?.firstName?.charAt(0)?.toUpperCase() || 'V'}
              </span>
            </div>
            <div className="flex flex-col items-start justify-start space-y-2">
              <h1 className="text-3xl font-medium text-[#0F172A]">{`${dataEmployeePersonalDetail?.Employee?.firstName || ''} ${dataEmployeePersonalDetail?.Employee?.middleName || ''} ${dataEmployeePersonalDetail?.Employee?.lastName || ''}`.trim()}</h1>
              <p className="text-base text-[#374151]">Employee ID : {dataEmployeePersonalDetail?.Employee?.employeeId}</p>
              <p className="text-base text-[#374151]">{dataEmployeePersonalDetail?.Employee?.Departement?.name}</p>
            </div>
          </div>
          <div className="h-full flex items-center justify-center">
            <div className={`flex items-center justify-center px-10 py-1 ${dataEmployeePersonalDetail?.Employee?.status === "active" ? "bg-green-td-50" : "bg-gray-td-50"} rounded-full`}>
              <p className={`${dataEmployeePersonalDetail?.Employee?.status === "active" ? "text-green-td-600" : "text-gray-td-600"} text-base font-normal`}>{dataEmployeePersonalDetail?.Employee?.status === "active" ? "Active" : "Inactive"}</p>
            </div>
          </div>
        </div>
        <div className="w-full flex flex-col px-10 py-5 bg-[#FFF3E0] space-y-4">
          <div className="flex items-center justify-start space-x-2">
            <Info weight="fill" size={20} className="text-[#FF8800]" />
            <p className="text-xl font-medium">Need Your Attention</p>
          </div>
          <div className="w-[90%] flex items-start justify-start space-x-4">
            <div className="mt-2.5 ms-1">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="5" cy="5" r="5" fill="#0F172A"/>
              </svg>
            </div>
            <p className="text-lg font-normal text-[#374151]">An invite has been sent to this employee to access the Employee Self Service Portal. However, the employee is yet to accept it. <span className="text-[#1F87FF]">Reinvite</span> <span className="text-[#1F87FF]">|</span> <span className="text-[#1F87FF]">Disable Portal</span></p>
          </div>
        </div>
        <div className="w-full flex">
          <DocumentPayslipEmployeePortal isAdminPortal={true} uuid={dataEmployeePersonalDetail?.Employee?.uuid} />
        </div>
      </div>
    </div>
  );
}

export default PayAndSlipEmployeeDetail;