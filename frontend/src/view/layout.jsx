import { Outlet, useLocation, matchPath, Navigate } from "react-router-dom";
import WildCard from "../view/wildCard";
import HeaderBar from "./component/headerBar";
import { useEffect, useState } from "react";
import SideBar from "./component/sideBar";
import ScrollToTop from "./component/scrollToTop";
import zohoStore from "../store/zohoStoreManagement";

function Layout() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const isRootPath = location.pathname === "/";
  const { access_token, refreshTokenZoho } = zohoStore();

  useEffect(() => {
    if (!access_token) {
      refreshTokenZoho();
    }
  }, []);

  if (isRootPath) {
    return <Navigate to="/employees" replace />;
  }

  const validPaths = [
    "/employees","/dashboard","/pay-runs","/reimbursement","/proof-of-investments", "/salary-revision", "/form-six-teen", "/loan", "/giving", "/documents", "/reports", "/setting", "/add-employees"
  ];
  
  const isValidPath = validPaths.includes(location.pathname) || matchPath("/add-employees/:id", location.pathname);

  const isLoginPage = ["/login"].includes(location.pathname);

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
    <div className="w-full flex relative">
      <ScrollToTop />
      <HeaderBar setIsSidebarOpen={setIsSidebarOpen} isSidebarOpen={isSidebarOpen} />
      <SideBar setIsSidebarOpen={setIsSidebarOpen} isSidebarOpen={isSidebarOpen} />
      <div className="w-full h-screen pt-28 pb-5 flex items-center justify-center overflow-y-scroll scroll-container">
        <Outlet />
      </div>
    </div>
  );
}

export default Layout;
