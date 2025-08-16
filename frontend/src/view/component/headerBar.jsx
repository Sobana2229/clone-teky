import { Bell, Gear, MagnifyingGlass, PintGlass, User, Wallet } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import authStoreManagements from "../../store/tdPayroll/auth";

function HeaderBar({ setIsSidebarOpen, isSidebarOpen }) {
    const { user } = authStoreManagements();
    const navigate = useNavigate();
    const toggleProfiles = async () => {
    };

    const fetchNotification = async () => {
    };

    const readNotif = async (title) => {
    }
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
                    <div className="h-8 w-8 rounded-full bg-blue-500"></div>
                </div>
            </div>
        </div>
    );
}

export default HeaderBar;
