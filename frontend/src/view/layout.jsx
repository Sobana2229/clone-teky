import { Outlet, useLocation, matchPath, Navigate, useNavigate } from "react-router-dom";
import WildCard from "../view/wildCard";
import HeaderBar from "./component/headerBar";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import SideBar from "./component/sideBar";
import ScrollToTop from "./component/scrollToTop";
import authStoreManagements from "../store/tdPayroll/auth";
import configurationStoreManagements from "../store/tdPayroll/configuration";

function Layout() {
  const navigate = useNavigate();
  const {  error: authError, clearError: clearAuthError, fetchMe } = authStoreManagements();
  const {  error: configurationError, clearError: clearconfigurationError } = configurationStoreManagements();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const isRootPath = location.pathname === "/";

  const errorHandlers = (error, storeName) => {
    const { pathname } = location
    if (error == "access_token is not defined") {
      localStorage.clear();
      if(pathname == "/register" || pathname == "/login") return;
      navigate("/login");
      return
    }
    let formatting = [];
    
    if (Array.isArray(error)) {
      error?.map(el => {
        formatting.push(el?.message || el?.user || el);
      });
    } else if (error && typeof error === 'object') {
      const errorMessage = error.message || error.user || error.error || error.msg;
      if (errorMessage) {
        formatting.push(errorMessage);
      }
    } else if (error) {
      formatting.push(error == "access_token is not defined" ? "Please login again" : error);
    }

    const msg = formatting.join(", ");
    if (!msg) return;
    if(pathname == "/login" && msg === "You must login again.") return
    toast.error(`${storeName}: ${msg}`, {
      autoClose: 3000,
      closeButton: false,
      hideProgressBar: true,
      position: "top-center",
      theme: "colored"
    });
  };

  useEffect(() => {
    const access_token = localStorage.getItem("accessToken");
    fetchMe(access_token)
  }, [location.pathname])

  useEffect(() => {
    if (authError) {
      errorHandlers(authError, 'Auth');
      clearAuthError();
    }
  }, [authError]);

  useEffect(() => {
    if (configurationError) {
      errorHandlers(configurationError, 'Auth');
      clearconfigurationError();
    }
  }, [configurationError]);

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
