import { Briefcase, Calendar, CalendarCheck, Receipt, Users } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import HeaderReusable from "./setting/headerReusable";
import { useNavigate } from "react-router-dom";
import { useGetSubSideBarDetails } from "../hooks/useGetSubSideBarDetails";
import subSidebarStoreManagements from "../../store/tdPayroll/setting/subSidebarStoreManagements";

// this sub sidebar is copy from detail employee page
function SubSideBar({children}) {
    const navigate = useNavigate();
    const {
        menuItems,
        headers,
    } = useGetSubSideBarDetails();
    
    const [activeTab, setActiveTab] = useState({});
    const { activeTab: savedActiveTab, setSubSidebarState } = subSidebarStoreManagements();

    useEffect(() => {
        if (!menuItems?.length) return;

        const initialActive = 
            menuItems.find(item => item.title === savedActiveTab) ||
            menuItems[0];

        setActiveTab(initialActive)
        navigate(initialActive?.to);
    }, [menuItems])

    const onTabChange = (menuItem) => {
        setActiveTab(menuItem);
        navigate(menuItem.to);
    }

    // save last active tab to zustand after unmount
    useEffect(() => {
        return () => {
            setSubSidebarState({ activeTab: activeTab?.title });
        };
    }, [activeTab]);
    
    return (
        <div
            className="w-full h-full bg-[#F9FAFB] flex flex-col overflow-hidden"
        >

            {/* Top Bar with Title - STICKY HEADER */}
            <div
                className="flex-shrink-0 sticky top-0 z-10 bg-[#F9FAFB]"
            >
                <HeaderReusable title={activeTab.title} />
            </div>

            {/* Side Bar and Main Content Wrapper */}
            <div
                className="w-full flex-1 flex overflow-hidden"
            >
                {/* Side Bar - STICKY */}
                <div className="w-64 flex-shrink-0 border-r border-[#E5E7EB] overflow-y-auto">
                    <div className="w-full h-full bg-[#E5E7EB] flex flex-col">
                        {/* Header - Title inside sidebar */}
                        <div className="px-6 py-6">
                            <h1 className="text-xl font-semibold text-[#111827]">{headers}</h1>
                        </div>

                        {/* Menu Items */}
                        <nav className="flex-1 px-4 py-4 space-y-2">
                            {menuItems.map((item) => {
                                const IconComponent = item?.icon;
                                const isActive = activeTab?.title === item?.title;

                                return (
                                    <div key={item?.id} className="relative">
                                        <button
                                            onClick={() => onTabChange(item)}
                                            className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left rounded-lg transition-all duration-200 ${isActive
                                                ? "bg-white text-[#1F87FF] shadow-sm"
                                                : "text-[#6B7280] hover:bg-white/50 hover:text-[#374151]"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                {/* Icon */}
                                                {IconComponent}

                                                <span
                                                    className={`text-sm font-medium ${isActive ? "text-[#1F87FF]" : "text-[#6B7280]"}`}
                                                >
                                                    {item.title}
                                                </span>
                                            </div>
                                        </button>
                                    </div>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                {/* Main Content - SCROLLABLE */}
                <div className="flex-1 overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default SubSideBar;
