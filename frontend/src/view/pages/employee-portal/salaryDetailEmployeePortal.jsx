import { useState } from "react";
import { salaryDetailPortalConfig } from "../../../../data/dummy";
import { CaretDownIcon } from "@phosphor-icons/react";
import PayslipEmployeePortal from "./salaryDetail/payslipEmployeePortal";
import SalaryStructureEmployeePortal from "./salaryDetail/salaryStructureEmployeePortal";
import AnnualEarningEmployeePortal from "./salaryDetail/annualEarningEmployeePortal";
import EpfContributionSumEmployeePortal from "./salaryDetail/EpfContributionSumEmployeePortal";
import InsuranceSumEmployeePortal from "./salaryDetail/insuranceSumEmployeePortal";
import LabourFundSumployeePortal from "./salaryDetail/labourFundSumployeePortal";

function SalaryDetailEmployeePortal() {
    const [activeTab, setActiveTab] = useState("EPF Contribution Summary");
    const [showDropdown, setShowDropdown] = useState({});
    
    const handleTabClick = (tab) => {
        if (tab.hasDropdown) {
            setShowDropdown(prev => ({
                ...prev,
                [tab.id]: !prev[tab.id]
            }));
        } else {
            setActiveTab(tab.label);
            setShowDropdown({});
        }
    };

    const handleDropdownSelect = (subTab, parentTabId) => {
        setActiveTab(subTab);
        setShowDropdown(prev => ({
            ...prev,
            [parentTabId]: false
        }));
    };
    return (
        <div className="w-full h-screen bg-gray-100 flex items-center justify-center">
            <div className="w-full h-full overflow-y-auto">
                <div className="bg-white shadow-sm">
                    {/* Tab Navigation */}
                    <div className="border-b border-gray-200">
                        <nav className="flex space-x-8 px-6" aria-label="Tabs">
                            {salaryDetailPortalConfig?.map((tab) => (
                                <div key={tab.id} className="relative">
                                    <button
                                        onClick={() => handleTabClick(tab)}
                                        className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center space-x-1 ${
                                            activeTab === tab.label || 
                                            (tab.hasDropdown && tab.subTabs?.some(sub => sub === activeTab))
                                                ? 'border-blue-500 text-blue-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <span>{tab.label}</span>
                                        {tab.hasDropdown && (
                                            <CaretDownIcon
                                                size={16} 
                                                className={`transition-transform duration-200 ${
                                                    showDropdown[tab.id] ? 'rotate-180' : ''
                                                }`}
                                            />
                                        )}
                                    </button>

                                    {/* Dropdown Menu */}
                                    {tab.hasDropdown && showDropdown[tab.id] && (
                                        <div className="absolute top-full left-0 mt-0 w-64 bg-white border border-gray-200 rounded-md shadow-lg z-50">
                                            <div className="py-2">
                                                {tab.subTabs?.map((subTab) => (
                                                    <button
                                                        key={subTab}
                                                        onClick={() => handleDropdownSelect(subTab, tab.id)}
                                                        className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                                                            activeTab === subTab ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                                        }`}
                                                    >
                                                        {subTab}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </nav>
                    </div>
                    
                    {/* Tab Content */}
                    <div className="bg-white min-h-screen p-6">
                        {activeTab == "Salary Structure" && (
                            <SalaryStructureEmployeePortal />
                        )}
                        {activeTab == "Payslips" && (
                            <PayslipEmployeePortal />
                        )}
                        {activeTab == "Annual Earnings" && (
                            <AnnualEarningEmployeePortal />
                        )}
                        {activeTab == "EPF Contribution Summary" && (
                            <EpfContributionSumEmployeePortal />
                        )}
                        {activeTab == "Employee State Insurance Summary" && (
                            <InsuranceSumEmployeePortal />
                        )}
                        {activeTab == "TN Labour Welfare Fund Summary" && (
                            <LabourFundSumployeePortal />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SalaryDetailEmployeePortal;