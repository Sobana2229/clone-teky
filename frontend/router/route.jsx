import { createBrowserRouter, Navigate } from "react-router-dom";
import WildCard from "../src/view/wildCard";
import Layout from "../src/view/layout";
import EmployeesPage from "../src/view/pages/employeesPage";
import Dashboard from "../src/view/pages/dashboard";
import PayRuns from "../src/view/pages/payRuns";
import Reimbursement from "../src/view/pages/reimbursement";
import ProofOfInvestments from "../src/view/pages/proofOfInvestments";
import SalaryRevision from "../src/view/pages/salaryRevision";
import FormSixTeen from "../src/view/pages/formSixTeen";
import LoanPages from "../src/view/pages/loan";
import GivingPages from "../src/view/pages/giving";
import DocumentPages from "../src/view/pages/documents";
import ReportPages from "../src/view/pages/reports";
import SettingPages from "../src/view/pages/settings";
import FormEmployees from "../src/view/pages/formAddEmplyees/formEmployees";
import TimesheetPage from "../src/view/pages/timesheetPage";
import AttandancePage from "../src/view/pages/attandancePage";
import LeavesPages from "../src/view/pages/leavesPages";
import DetailEmployeePages from "../src/view/pages/employee/detailEmployeePages";
import EditTamplates from "../src/view/pages/settingPages/templates/editTamplates";
import LossOfPayDetails from "../src/view/pages/lossOfPayDetails";

const isAuthenticated = () => {
    // return sessionStorage.getItem("accessToken") && sessionStorage.getItem("refreshToken");
};
const ProtectedRoute = ({ element }) => {
    // return isAuthenticated() ? element : <Navigate to="/login" replace />;
    return element;
};

const publicRoutes = [
    // { path: "login", element: <AuthPages /> },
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
    { path: "tamplates/:id", element: <EditTamplates /> },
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
