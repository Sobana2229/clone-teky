import SalaryComponents from "./settingPages/salaryComponents";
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
import EmployeePortalComponents from "./settingPages/employeePortal";
import OrganisationSetting from "./settingPages/organisationSetting";
import SetupConfigurationSetting from "./settingPages/setupConfigurationSetting";

const routeComponentMap = {
  "/setting/organisation": OrganisationSetting,
  "/setting/setup-configuration": SetupConfigurationSetting,
  "/setting/salary-components": SalaryComponents,
  "/setting/portal-settings": EmployeePortalComponents,
  "/setting/leave-attendance": LeaveAndAttendance,
  "/setting/preferences": Preferences,
  "/setting/approvals": Approvals,
  "/setting/automation": Automation,
  "/setting/developer-space": DeveloperSpace,
  "/setting/users-roles": UsersAndRoles,
  "/setting/reporting-tags": ReportingTags,
  "/setting/email-templates": EmailTemplates,
  "/setting/templates": Templates,
  "/setting/zoho-integrations": ZohoIntegrations,
  "/setting/direct-deposit": DirectDeposit,
  "/setting/backup-data": BackupData,
};

function SettingPages() {
  const location = useLocation();
  const ActiveComponent = routeComponentMap[location.pathname] || OrganisationSetting;

  return (
    <div className="w-full h-full flex items-center justify-start">
      <div className="flex-1 h-full overflow-y-hidden">
        <ActiveComponent />
      </div>
    </div>
  );
}

export default SettingPages;