import { Outlet, useLocation, matchPath, Navigate } from "react-router-dom";
import WildCard from "../view/wildCard";
import HeaderBar from "./component/headerBar";
import { useState } from "react";
import SideBar from "./component/sideBar";
import ScrollToTop from "./component/scrollToTop";

function Layout() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const isRootPath = location.pathname === "/";

  if (isRootPath) {
    return <Navigate to="/employees" replace />;
  }

  const validPaths = [
    "/employees","/dashboard","/pay-runs","/reimbursement","/proof-of-investments", "/salary-revision", "/form-six-teen", "/loan", "/giving", "/documents", "/reports", "/setting", "/add-employees", "/timesheet", "/attandance", "/leaves", "/templates", "/los-leaves"
  ];
  
  const isValidPath = validPaths.includes(location.pathname) || matchPath("/add-employees/:id", location.pathname) || matchPath("/employees/:id", location.pathname) || matchPath("/templates/:id", location.pathname);

  const isLoginPage = ["/login"].includes(location.pathname) || ["/register"].includes(location.pathname);

  if (isLoginPage) {
    return (
      <div className="w-full flex relative">
        <Outlet />
      </div>
    );
  }

  if (!isValidPath) {
    return (
      <div className="w-full flex relative">
        <WildCard />
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex relative">
      <ScrollToTop />
      {!location.pathname.includes("/templates") && (
        <>
          <HeaderBar setIsSidebarOpen={setIsSidebarOpen} isSidebarOpen={isSidebarOpen} />
          <SideBar setIsSidebarOpen={setIsSidebarOpen} isSidebarOpen={isSidebarOpen} />
        </>
      )}
      <div className="w-full h-full flex items-center justify-center overflow-y-scroll scroll-container">
        <Outlet />
      </div>
    </div>
  );
}

export default Layout;
