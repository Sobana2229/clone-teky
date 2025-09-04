import { useEffect, useState } from "react";
import { SideBarSettings } from "../../../../data/subSidebar";
import OrganisationProfile from "./settingPages/organisationProfile";
import WorkLocations from "./settingPages/workLocations";
import Departments from "./settingPages/departments";
import Designations from "./settingPages/designations";
import StatutoryComponents from "./settingPages/statutoryComponents";
import SalaryComponents from "./settingPages/salaryComponents";
import Taxes from "./settingPages/taxes";
import PaySchedule from "./settingPages/paySchedule";
import LeaveAndAttendance from "./settingPages/leaveAndAttendance";
import Preferences from "./settingPages/preferences";
import Approvals from "./settingPages/approvals";
import Automation from "./settingPages/automation";
import DeveloperSpace from "./settingPages/developerSpace";
import UsersAndRoles from "./settingPages/usersAndRoles";
import ReportingTags from "./settingPages/reportingTags";
import EmailTemplates from "./settingPages/emailTemplates";
import Templates from "./settingPages/templates";
import ZohoIntegrations from "./settingPages/zohoIntegrations";
import DirectDeposit from "./settingPages/directDeposit";
import BackupData from "./settingPages/backupData";
import { useLocation } from "react-router-dom";
import BrandingPages from "./settingPages/branding";
import EmployeePortalComponents from "./settingPages/employeePortal";
import SenderEmailPreference from "./settingPages/senderEmailPreference";

function SettingPages() {
  const [activeIndex, setActiveIndex] = useState("Organisation Profile");
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get("tab");
    if (tab && SideBarSettings.some(el => el.title === tab)) {
      setActiveIndex(tab);
    }
  }, [location.search]);


  return (
    <div className="w-full h-full flex items-center justify-start pt-12">
      <div className="w-[15%] h-full overflow-y-scroll flex items-center justify-center border-r">
        <div className="w-full h-full flex flex-col items-start justify-start py-5 px-3 space-y-2">
          <h1 className="w-full text-left px-3 text-2xl">Settings</h1>
          <div className="w-full flex flex-col pb-10 space-y-1">
            {SideBarSettings?.map((el, idx) => {
              const isActive = activeIndex === el?.title;
              return (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(el?.title)}
                  className={`w-full py-2 px-4 text-left transition-all duration-300 rounded-md ${
                    isActive
                      ? "bg-[#3F8DFB] text-white"
                      : "bg-white text-black hover:bg-[#a4d1ff] hover:text-white"
                  }`}
                >
                  {el?.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="flex-1 h-full overflow-y-hidden">
        {activeIndex === "Organisation Profile" && <OrganisationProfile />}
        {activeIndex === "Branding" && <BrandingPages />}
        {activeIndex === "Work Locations" && <WorkLocations />}
        {activeIndex === "Departments" && <Departments />}
        {activeIndex === "Designations" && <Designations />}
        {activeIndex === "Statutory Components" && <StatutoryComponents />}
        {activeIndex === "Salary Components" && <SalaryComponents />}
        {activeIndex === "Employee Portal" && <EmployeePortalComponents />}
        {activeIndex === "Taxes" && <Taxes />}
        {activeIndex === "Pay Schedule" && <PaySchedule />}
        {activeIndex === "Leave And Attendance" && <LeaveAndAttendance />}
        {activeIndex === "Preferences" && <Preferences />}
        {activeIndex === "Approvals" && <Approvals />}
        {activeIndex === "Automation" && <Automation />}
        {activeIndex === "Developer Space" && <DeveloperSpace />}
        {activeIndex === "Users And Roles" && <UsersAndRoles />}
        {activeIndex === "Reporting Tags" && <ReportingTags />}
        {activeIndex === "Email Templates" && <EmailTemplates />}
        {activeIndex === "Sender Email Preference" && <SenderEmailPreference />}
        {activeIndex === "Templates" && <Templates />}
        {activeIndex === "Zoho Integrations" && <ZohoIntegrations />}
        {activeIndex === "Direct Deposit" && <DirectDeposit />}
        {activeIndex === "Backup Data" && <BackupData />}
      </div>
    </div>
  );
}

export default SettingPages;