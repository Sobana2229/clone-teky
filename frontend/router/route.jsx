import { createBrowserRouter, Navigate } from "react-router-dom";
import WildCard from "../src/view/wildCard";
import Layout from "../src/view/layout";
import EmployeesPage from "../src/view/pages/adminPortal/employeesPage";
import Dashboard from "../src/view/pages/adminPortal/dashboard";
import PayRuns from "../src/view/pages/adminPortal/payRuns";
import Reimbursement from "../src/view/pages/adminPortal/reimbursement";
import ProofOfInvestments from "../src/view/pages/adminPortal/proofOfInvestments";
import SalaryRevision from "../src/view/pages/adminPortal/salaryRevision";
import FormSixTeen from "../src/view/pages/adminPortal/formSixTeen";
import LoanPages from "../src/view/pages/adminPortal/loan";
import GivingPages from "../src/view/pages/adminPortal/giving";
import DocumentPages from "../src/view/pages/adminPortal/documents";
import ReportPages from "../src/view/pages/adminPortal/reports";
import SettingPages from "../src/view/pages/adminPortal/settings";
import FormEmployees from "../src/view/pages/adminPortal/formAddEmplyees/formEmployees";
import TimesheetPage from "../src/view/pages/adminPortal/timesheetPage";
import AttandancePage from "../src/view/pages/adminPortal/attandancePage";
import LeavesPages from "../src/view/pages/adminPortal/leavesPages";
import DetailEmployeePages from "../src/view/pages/adminPortal/employee/detailEmployeePages";
import EditTamplates from "../src/view/pages/adminPortal/settingPages/templates/editTamplates";
import LossOfPayDetails from "../src/view/pages/adminPortal/lossOfPayDetails";
import LoginPages from "../src/view/pages/auth/login";
import RegisterPage from "../src/view/pages/auth/register";
import RegisterOrganizationPage from "../src/view/pages/auth/registerOrganization";
import EmployeeInvitationValidation from "../src/view/pages/auth/EmployeeInvitationValidation";

const isAuthenticated = () => {
    // return localStorage.getItem("accessToken") && localStorage.getItem("refreshToken");
    return localStorage.getItem("accessToken");
};
const ProtectedRoute = ({ element }) => {
    return isAuthenticated() ? element : <Navigate to="/login" replace />;
};

const publicRoutes = [
    { path: "login", element: <LoginPages /> },
    { path: "register", element: <RegisterPage /> },
    { path: "invite-employee/:token", element: <EmployeeInvitationValidation /> },
];

const privateRoutes = [
    { path: "employees", element: <EmployeesPage /> },
    { path: "timesheet", element: <TimesheetPage /> },
    { path: "attandance", element: <AttandancePage /> },
    { path: "leaves", element: <LeavesPages /> },
    { path: "dashboard", element: <Dashboard /> },
    { path: "pay-runs", element: <PayRuns /> },
    { path: "reimbursement", element: <Reimbursement /> },
    { path: "proof-of-investments", element: <ProofOfInvestments /> },
    { path: "salary-revision", element: <SalaryRevision /> },
    { path: "form-six-teen", element: <FormSixTeen /> },
    { path: "loan", element: <LoanPages /> },
    { path: "giving", element: <GivingPages /> },
    { path: "documents", element: <DocumentPages /> },
    { path: "reports", element: <ReportPages /> },
    { path: "setting", element: <SettingPages /> },
    { path: "add-employees", element: <FormEmployees /> },
    { path: "los-leaves", element: <LossOfPayDetails /> },
    { path: "employees/:id", element: <DetailEmployeePages /> },
    { path: "templates/:id", element: <EditTamplates /> },
    { path: "register-organization", element: <RegisterOrganizationPage /> },
];

const router = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        children: [
            ...publicRoutes,
            ...privateRoutes.map(route => ({
                path: route.path,
                element: <ProtectedRoute element={route.element} />,
            })),
            { path: "*", element: <WildCard /> },
        ],
    },
]);

export default router;
