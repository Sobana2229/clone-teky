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
    <div className={`${isSidebarOpen ? "w-[16.9%]" : "w-fit"} h-screen bg-[#21263B] flex flex-col items-center justify-between pt-14`}>
      <div className="w-full h-[80%] space-y-5">
        {location.pathname.includes("/employee-portal") && (
          <>
            <div className="w-full flex flex-col items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-yellow-300">
                {/* img */}
              </div>
              <div className="w-full flex flex-col items-center justify-center space-y-2">
                <h1 className="text-white text-lg font-medium">{user?.firstName}{user?.middleName}{user?.lastName}</h1>
              <Link to="/employee-portal/profile-detail" className="text-white text-sm font-medium">View My Profiles</Link>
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
                      {isSidebarOpen && <h1 className="text-sm font-medium">{title}</h1>}
                    </div>
                    {isSidebarOpen && (isOpen ? <CaretUp size={16} weight="fill" className="text-white" /> : <CaretDown size={16} weight="fill" className="text-white" />)}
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
                      {isSidebarOpen && <h1 className="text-sm font-medium">{title}</h1>}
                    </div>
                  </Link>
                )}
                {isDropdown && isOpen && <SideBarSubList subNavbarTitle={subMenu} isSidebarOpen={isSidebarOpen} />}
              </div>
            );
          })}
        </div>
      </div>
      <div className={`w-full flex flex-col items-center justify-center`}>
        {user?.role?.permissions?.length > 0 && (
          <button onClick={() => {
            if(location.pathname.includes("/employee-portal")){
              navigate("/")
            }else{
              navigate("/employee-portal")
            }
          }} className="flex items-center justify-center space-x-3 text-white py-4 w-full duration-300 ease-in-out rounded-md bg-gray-900 hover:bg-gray-950">
            {isSidebarOpen && <h1 className="text-lg font-medium">Access Portal</h1>}
          </button>
        )}
        <button onClick={handleLogout} className="flex items-center justify-center space-x-3 text-white py-4 w-full duration-300 ease-in-out rounded-md bg-gray-900 hover:bg-gray-950">
          <DoorOpen size={25} />
          {isSidebarOpen && <h1 className="text-lg font-medium">Logout</h1>}
        </button>
        <div onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="w-full h-14 flex items-center justify-center bg-[#181C2E] cursor-pointer">
          <ArrowLeft className="text-white text-xl" />
        </div>
      </div>
    </div>
  );
}

export default SideBar;
