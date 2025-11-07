import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { AddressBook, ArrowLeft, Article, CaretDown, CaretUp, ChartDonut, CheckCircle, CurrencyDollar, DoorOpen, File, Folder, Gear, Heart, HouseIcon, InvoiceIcon, Money, MoneyIcon, PresentationChart, SignOut, Timer, Users } from "@phosphor-icons/react";
import SideBarSubList from "./subButtonSideBar/sideBarSubList.jsx";
import { SideBarApprovals } from "../../../data/subSidebar.js";
import authStoreManagements from "../../store/tdPayroll/auth.js";
import CheckInCheckOut from "./employeePortal/checkInCheckOut.jsx";

function SideBar({ isSidebarOpen, setIsSidebarOpen }) {
  const { logout, user } = authStoreManagements();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const sidebarAdminPortal = [
    { title: "Dashboard", to: "/dashboard", icon: <ChartDonut size={20} />},
    { title: "Employees", to: "/employees", icon: <Users size={20} />},
    // { title: "Timesheet Payroll", to: "/timesheet", icon: <Timer size={20} />},
    // { title: "Attandance Payroll", to: "/attandance", icon: <AddressBook size={20} />},
    // { title: "Leaves Payroll", to: "/leaves", icon: <SignOut size={20} />},
    // { title: "Loss of Pay details", to: "/los-leaves", icon: <DoorOpen size={20} />},
    { title: "Pay Runs", to: "/pay-runs", icon: <Money size={20} />},
    { title: "Approvals", to: "#", icon: <CheckCircle size={20} />, isDropdown: true, subMenu: SideBarApprovals },
    // { title: "Form 16", to: "/form-six-teen", icon: <Article size={20} />},
    { title: "Benefits", to: "/loan", icon: <CurrencyDollar size={20} />},
    // { title: "Giving", to: "/giving", icon: <Heart size={20} />},
    { title: "Documents", to: "/documents", icon: <Folder size={20} />},
    { title: "Reports", to: "/reports", icon: <PresentationChart size={20} />},
    { title: "Settings", to: "/setting", icon: <Gear size={20} />},
  ];
  const sidebarEmployeePortal = [
    { title: "Home", to: "/employee-portal", icon: <HouseIcon size={20} />},
    { title: "Salary Details", to: "/employee-portal/salary-Detail", icon: <MoneyIcon size={20} />},
    { title: "Leave & Attendance", to: "/employee-portal/leave-attendance", icon: <AddressBook size={20} />},
    { title: "Reimbursement", to: "/employee-portal/reimbursement", icon: <MoneyIcon size={20} />},
    // { title: "Investments", to: "/employee-portal/investment", icon: <InvoiceIcon size={20} />},
    { title: "Documents", to: "/employee-portal/document", icon: <File size={20} />},
    { title: "Benefits", to: "/employee-portal/loan", icon: <CurrencyDollar size={20} />},
  ];

  useEffect(() => {
    if(location.pathname.includes("/employee-portal")) {
      setMenuItems(sidebarEmployeePortal);
    }else{
      setMenuItems(sidebarAdminPortal);
    }
  }, [location.pathname]);

  useEffect(() => {
    if(location.pathname === "/setting"){
      setIsSidebarOpen(false)
    }else{
      setIsSidebarOpen(true)
    }
  }, [location.pathname]);

  const handleLogout = async () => {
    const access_token = localStorage.getItem("accessToken");
    const response = await logout(access_token);
    if(response === "success logout"){
      navigate("/login") 
    }
  };

  return (
    <div
      className={`${
        isSidebarOpen ? "w-[16.9%]" : "w-fit"
      } h-screen bg-[#21263B] flex flex-col items-center justify-between pt-14`}
    >
      <div className="w-full h-[80%] space-y-5">
        {location.pathname.includes("/employee-portal") && (
          <>
            <div className="w-full flex flex-col items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-yellow-300">
                {/* img */}
              </div>
              <div className="w-full flex flex-col items-center justify-center space-y-2">
                <h1 className="text-white text-lg font-medium">
                  {user?.firstName}
                  {user?.middleName}
                  {user?.lastName}
                </h1>
                <Link
                  to="/employee-portal/profile-detail"
                  className="text-white text-sm font-medium"
                >
                  View My Profiles
                </Link>
              </div>
            </div>
            <CheckInCheckOut />
          </>
        )}
        <div className="w-full h-full flex flex-col px-3 space-y-3 overflow-y-auto">
          {menuItems.map(({ title, to, icon, isDropdown, subMenu }) => {
            const isActive = location.pathname === to;
            const isOpen = activeDropdown === title;
            return (
              <div key={title} className="w-full">
                {isDropdown ? (
                  <button
                    onClick={() => {
                      if (!isSidebarOpen) {
                        setIsSidebarOpen(true);
                      } else {
                        setActiveDropdown(isOpen ? null : title);
                      }
                    }}
                    className={`w-full flex items-center justify-between p-2 duration-300 ease-in-out group rounded-md text-white ${
                      isActive || isOpen ? "bg-[#3F8DFB]" : "hover:bg-[#3F8DFB]"
                    }`}
                  >
                    <div className="flex items-center space-x-3 text-white">
                      {icon}
                      {isSidebarOpen && (
                        <h1 className="text-sm font-medium">{title}</h1>
                      )}
                    </div>
                    {isSidebarOpen &&
                      (isOpen ? (
                        <CaretUp
                          size={16}
                          weight="fill"
                          className="text-white"
                        />
                      ) : (
                        <CaretDown
                          size={16}
                          weight="fill"
                          className="text-white"
                        />
                      ))}
                  </button>
                ) : (
                  <Link
                    to={to}
                    onClick={() => setActiveDropdown(null)}
                    className={`w-full flex items-center text-white p-2 duration-300 ease-in-out rounded-md ${
                      isActive ? "bg-[#3F8DFB]" : "hover:bg-[#3F8DFB]"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {icon}
                      {isSidebarOpen && (
                        <h1 className="text-sm font-medium">{title}</h1>
                      )}
                    </div>
                  </Link>
                )}
                {isDropdown && isOpen && (
                  <SideBarSubList
                    subNavbarTitle={subMenu}
                    isSidebarOpen={isSidebarOpen}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className={`w-full flex flex-col items-center justify-center`}>
        {!location.pathname.includes("/employee-portal") &&
          user?.isEnablePortalAccess && (
            <button
              onClick={() => navigate("/employee-portal")}
              className="flex items-center justify-center space-x-3 text-white py-4 w-full duration-300 ease-in-out rounded-md hover:bg-[#3F8DFB]"
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 21 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M15.75 21C17.1424 21 18.4777 20.4469 19.4623 19.4623C20.4469 18.4777 21 17.1424 21 15.75C21 14.3576 20.4469 13.0223 19.4623 12.0377C18.4777 11.0531 17.1424 10.5 15.75 10.5C14.3576 10.5 13.0223 11.0531 12.0377 12.0377C11.0531 13.0223 10.5 14.3576 10.5 15.75C10.5 17.1424 11.0531 18.4777 12.0377 19.4623C13.0223 20.4469 14.3576 21 15.75 21ZM16.281 12.219L18.531 14.469C18.6718 14.6098 18.7509 14.8008 18.7509 15C18.7509 15.1992 18.6718 15.3902 18.531 15.531C18.3902 15.6718 18.1992 15.7509 18 15.7509C17.8008 15.7509 17.6098 15.6718 17.469 15.531L16.5 14.5605V18.75C16.5 18.9489 16.421 19.1397 16.2803 19.2803C16.1397 19.421 15.9489 19.5 15.75 19.5C15.5511 19.5 15.3603 19.421 15.2197 19.2803C15.079 19.1397 15 18.9489 15 18.75V14.5605L14.031 15.531C13.8902 15.6718 13.6992 15.7509 13.5 15.7509C13.3008 15.7509 13.1098 15.6718 12.969 15.531C12.8282 15.3902 12.7491 15.1992 12.7491 15C12.7491 14.8008 12.8282 14.6098 12.969 14.469L15.219 12.219C15.2887 12.1492 15.3714 12.0937 15.4626 12.0559C15.5537 12.0181 15.6513 11.9987 15.75 11.9987C15.8487 11.9987 15.9463 12.0181 16.0374 12.0559C16.1286 12.0937 16.2113 12.1492 16.281 12.219ZM13.5 4.5C13.5 5.69347 13.0259 6.83807 12.182 7.68198C11.3381 8.52589 10.1935 9 9 9C7.80653 9 6.66193 8.52589 5.81802 7.68198C4.97411 6.83807 4.5 5.69347 4.5 4.5C4.5 3.30653 4.97411 2.16193 5.81802 1.31802C6.66193 0.474106 7.80653 0 9 0C10.1935 0 11.3381 0.474106 12.182 1.31802C13.0259 2.16193 13.5 3.30653 13.5 4.5ZM9 7.5C9.79565 7.5 10.5587 7.18393 11.1213 6.62132C11.6839 6.05871 12 5.29565 12 4.5C12 3.70435 11.6839 2.94129 11.1213 2.37868C10.5587 1.81607 9.79565 1.5 9 1.5C8.20435 1.5 7.44129 1.81607 6.87868 2.37868C6.31607 2.94129 6 3.70435 6 4.5C6 5.29565 6.31607 6.05871 6.87868 6.62132C7.44129 7.18393 8.20435 7.5 9 7.5Z"
                  fill="currentColor"
                />
                <path
                  d="M9.384 18C9.21225 17.5128 9.09699 17.0075 9.0405 16.494H1.5C1.5015 16.125 1.731 15.015 2.748 13.998C3.726 13.02 5.5665 12 9 12C9.39 12 9.76 12.0125 10.11 12.0375C10.449 11.526 10.854 11.0625 11.316 10.6605C10.616 10.5555 9.844 10.502 9 10.5C1.5 10.5 0 15 0 16.5C0 18 1.5 18 1.5 18H9.384Z"
                  fill="currentColor"
                />
              </svg>
              {isSidebarOpen && (
                <h1 className="text-lg font-medium">Employee Portal</h1>
              )}
            </button>
          )}
        {location.pathname.includes("/employee-portal") && (
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center justify-center space-x-3 text-white py-4 w-full duration-300 ease-in-out rounded-md hover:bg-[#3F8DFB]"
          >
            {isSidebarOpen && (
              <h1 className="text-lg font-medium">Switch to Admin View</h1>
            )}
          </button>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center justify-center space-x-3 text-white py-4 w-full duration-300 ease-in-out rounded-md bg-gray-900 hover:bg-gray-950"
        >
          <DoorOpen size={25} />
          {isSidebarOpen && <h1 className="text-lg font-medium">Logout</h1>}
        </button>
        <div
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="w-full h-14 flex items-center justify-center bg-[#181C2E] cursor-pointer"
        >
          <ArrowLeft className="text-white text-xl" />
        </div>
      </div>
    </div>
  );
}

export default SideBar;
