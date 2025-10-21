import React, { useState } from "react";
import PriorPayrunEmployeeInformation from "./detail/employeeInformation";
import PriorPayrunPayInformation from "./detail/payInformation";

const TABS = [
  {
    label: "1. Employee Information",
    url: "https://payroll.zoho.com/home#/prior-payroll/setup/employees"
  },
  {
    label: "2. Pay Information",
    url: "https://payroll.zoho.com/home#/prior-payroll/setup/pay-details"
  },
  {
    label: "3. Summary",
    url: "https://payroll.zoho.com/home#/prior-payroll/setup/summary"
  }
];

function PriorPayrunDetail() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="w-full h-full pt-12 px-8">
      <h2 className="text-xl font-semibold mb-4">Prior Payroll Details</h2>
      <div className="border-b border-gray-200 mb-6 flex gap-8">
        {TABS.map((tab, idx) => (
          <button
            key={tab.label}
            className={`text-base pb-2 transition-colors ${
              activeTab === idx
                ? "text-blue-600 border-b-2 border-blue-600 font-semibold"
                : "text-gray-600 hover:text-blue-600"
            }`}
            onClick={() => setActiveTab(idx)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Toggle Tab Content */}
      {activeTab === 0 && (
        <PriorPayrunEmployeeInformation />
      )}
      {activeTab === 1 && (
        <PriorPayrunPayInformation />
      )}
      {activeTab === 2 && (
        <div>
          <p className="mb-4">Summary Section. (You can fill with your summary/details here.)</p>
        </div>
      )}
    </div>
  );
}

export default PriorPayrunDetail;
