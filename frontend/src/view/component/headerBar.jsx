import { Bell, CalculatorIcon, Gear, MagnifyingGlass, PintGlass, User, Wallet } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import authStoreManagements from "../../store/tdPayroll/auth";
import { useState } from "react";

function HeaderBar({ setIsSidebarOpen, isSidebarOpen, setShowCalculator, showCalculator }) {
    const { user, logout } = authStoreManagements();
    const navigate = useNavigate();
    const [showProfilePopup, setShowProfilePopup] = useState(false);

    const fetchNotification = async () => {
    };

    const readNotif = async (title) => {
    }

    const handleLogout = async () => {
        const access_token = localStorage.getItem("accessToken");
        const response = await logout(access_token);
        if(response === "success logout"){
        navigate("/login") 
        }
    };
    return (
        <div className="w-full h-12 flex items-center justify-center absolute top-0 left-0 z-50">
            <div className={`${isSidebarOpen ? "w-[17.05%]" : "w-[3.7%] 3xl:w-[3.25%]"} h-full flex flex-col items-center justify-start bg-[#21263B]`}>
                {!isSidebarOpen && (
                    <div className="w-full h-full flex items-center justify-center">
                        <Wallet className="text-white text-2xl" />
                    </div>
                )}
                {isSidebarOpen && (
                    <div className="w-full flex items-center justify-start">
                        <div className="w-32 h-10 flex items-center justify-center">
                            <img className="object-cover mt-1" src="/logoTekydoct.png" alt="logo-tekydoct" />
                        </div>
                        <h1 className="text-white text-2xl">Payroll</h1>
                    </div>
                )}
            </div>
            <div className="w-full h-full bg-[#F7F7FD] flex items-center justify-between px-10 space-x-6">
                <div className="h-full flex items-center justify-center">
                    {/* <div className="w-[300px] flex items-center justify-center py-1.5 px-2 rounded-md space-x-3 bg-[#EDEDF7] border-[1px]">
                        <MagnifyingGlass />
                        <input type="text" placeholder="Search" className="w-full bg-transparent focus:ring-0 outline-none text-sm" />
                    </div> */}
                </div>
                <div className="w-fit flex items-center justify-center h-full space-x-5">
                    <button
                        onClick={() => setShowCalculator(!showCalculator)}
                    >
                        <CalculatorIcon className="text-xl" />
                    </button>
                    <div className="h-full flex items-center justify-center">
                        <h1>{user?.organization?.organizationDetail?.name}</h1>
                    </div>
                    <div className="h-full w-[1px] flex items-center justify-center">
                        <div className="h-1/2 w-full bg-gray-300"></div>
                    </div>
                    <div className="h-full flex items-center justify-center space-x-4">
                        <button>
                            <User className="text-xl" />
                        </button>
                        <button>
                            <Bell className="text-xl" />
                        </button>
                        <button>
                            <Gear className="text-xl" />
                        </button>
                    </div>
                    <button onClick={() => setShowProfilePopup(!showProfilePopup)} className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center">
                        <User className="text-white text-base" />
                    </button>
                </div>
            </div>
            
            {showProfilePopup && (
                <div className="absolute top-full right-10 z-50 bg-white shadow-lg rounded-lg border border-gray-200 w-72">
                    <div className="px-4 py-3 border-b border-gray-100 space-y-2">
                        <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center">
                                <User className="text-white text-lg" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">{user?.name || 'User Name'}</p>
                                <p className="text-xs text-gray-500">{user?.email || 'user@example.com'}</p>
                            </div>
                        </div>
                        <div className="w-full flex items-start justify-start flex-col space-y-2">
                            <div className="w-full flex flex-col justify-start items-start">
                                <p className="text-xs font-light capitalize">User ID:</p>
                                <span className="text-xs font-medium">{user?.uuid}</span>
                            </div>
                            <div className="w-full flex flex-col justify-start items-start">
                                <p className="text-xs font-light">Organisation ID:</p>
                                <span className="text-xs font-medium">{user?.organization?.organizationUuid}</span>
                            </div>
                        </div>
                    </div>
                    <div className="p-2 flex items-center justify-between">
                        <button className="text-blue-500 font-light text-sm capitalize">My Profiles</button>
                        <button onClick={handleLogout} className="text-red-500 font-light text-sm capitalize">Sign Out</button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default HeaderBar;
