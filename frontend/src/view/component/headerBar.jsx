import { Bell, CalculatorIcon, Gear, MagnifyingGlass, PintGlass, User, Wallet, List, CaretLeft, CaretUpDown } from "@phosphor-icons/react";
import { useLocation, useNavigate } from "react-router-dom";
import authStoreManagements from "../../store/tdPayroll/auth";
import { useState } from "react";
import ReuseableInput from "./reuseableInput";
import { SideBarApprovals, SideBarBenefits, SideBarBenefitEmployeee } from "../../../data/subSidebar.js";
import { useNavigation } from "../../context/NavigationContext";

function HeaderBar({ setIsSidebarOpen, isSidebarOpen, setShowCalculator, showCalculator }) {
    const location = useLocation();
    const { user, logout } = authStoreManagements();
    const navigate = useNavigate();
    const [showProfilePopup, setShowProfilePopup] = useState(false);
    const { customBackHandler } = useNavigation();

    const toTitleCaseFromSlug = (slug) => {
        if (!slug) return "";
        return slug
            .split("-")
            .filter(Boolean)
            .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
            .join(" ");
    };

    const getBreadcrumbsFromRoutes = (pathname, routes = [], options = {}) => {
        const { baseLabel = "Main", baseOnlyPaths = [] } = options;
        const base = [{ label: baseLabel }];

        // if (!pathname || pathname === "/" || baseOnlyPaths.includes(pathname)) return base;
        if (!pathname || pathname === "/" || baseOnlyPaths.includes(pathname)) return base;

        const matchTop = routes.find((r) => r?.to === pathname);
        if (matchTop) {
            if (Array.isArray(matchTop?.subMenu) && matchTop.subMenu.length > 0) {
                const child = matchTop.subMenu.find((s) => s?.to === pathname);
                if (child) {
                    return [...base, { label: matchTop.title }, { label: child.title }];
                }
            }
            return [...base, { label: matchTop.title }];
        }

        const matchChild = routes
            .filter((r) => Array.isArray(r?.subMenu))
            .map((r) => {
                const child = r.subMenu.find((s) => s?.to === pathname);
                return child ? { parent: r.title, child: child.title } : null;
            })
            .find(Boolean);

        if (matchChild) {
            return [...base, { label: matchChild.parent }, { label: matchChild.child }];
        }

        const last = pathname.split("/").filter(Boolean).pop();
        return [...base, { label: toTitleCaseFromSlug(last) || pathname }];
    };

    const normalizeEmployeePath = (pathname) => {
        if (!pathname) return pathname;
        if (pathname.startsWith("/employee-portal/loan/")) return "/employee-portal/loan";
        if (pathname.startsWith("/employee-portal/advance-salary/")) return "/employee-portal/advance-salary";
        return pathname;
    };

    const getBreadcrumbs = (pathname, isEmployeePortal) => {
        const normalizedPathname = isEmployeePortal ? normalizeEmployeePath(pathname) : pathname;
        const adminRoutes = [
            { title: "Dashboard", to: "/dashboard" },
            { title: "Employees", to: "/employees" },
            { title: "Pay Runs", to: "/pay-runs" },
            { title: "Approvals", to: "/reimbursement", subMenu: SideBarApprovals },
            { title: "Benefits", to: "/loans", subMenu: SideBarBenefits },
            { title: "Documents", to: "/documents" },
            { title: "Reports", to: "/reports" },
            { title: "Settings", to: "/setting" },
        ];

        const employeeRoutes = [
            { title: "Home", to: "/employee-portal" },
            { title: "Salary Details", to: "/employee-portal/salary-detail" },
            { title: "Leave & Attendance", to: "/employee-portal/leave-attendance" },
            { title: "Reimbursement", to: "/employee-portal/reimbursement" },
            { title: "Documents", to: "/employee-portal/document" },
            { title: "Benefits", to: "/employee-portal/loan", subMenu: SideBarBenefitEmployeee },
        ];

        if (isEmployeePortal) {
            return getBreadcrumbsFromRoutes(normalizedPathname, employeeRoutes, {
                baseOnlyPaths: ["/employee-portal"],
            });
        }

        return getBreadcrumbsFromRoutes(normalizedPathname, adminRoutes, {
            baseOnlyPaths: ["/dashboard"],
        });
    };

    const getAdminBreadcrumbs = (pathname) => {
        const adminRoutes = [
            { title: "Dashboard", to: "/dashboard" },
            { title: "Employees", to: "/employees" },
            { title: "Pay Runs", to: "/pay-runs" },
            { title: "Approvals", to: "/reimbursement", subMenu: SideBarApprovals },
            { title: "Benefits", to: "/loan" },
            { title: "Documents", to: "/documents" },
            { title: "Reports", to: "/reports" },
            { title: "Settings", to: "/setting" },
        ];

        const base = [{ label: "Main" }];
        const matchTop = adminRoutes.find((r) => r.to === pathname);
        if (matchTop) {
            return [...base, { label: matchTop.title }];
        }

        const matchChild = adminRoutes
            .filter((r) => Array.isArray(r.subMenu))
            .map((r) => {
                const child = r.subMenu.find((s) => s?.to === pathname);
                return child ? { parent: r.title, child: child.title } : null;
            })
            .find(Boolean);

        if (matchChild) {
            return [...base, { label: matchChild.parent }, { label: matchChild.child }];
        }

        const last = pathname.split("/").filter(Boolean).pop();
        return [...base, { label: toTitleCaseFromSlug(last) || pathname }];
    };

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
    const isEmployeePortal = location.pathname.includes("/employee-portal");
    const breadcrumbs = getBreadcrumbs(location.pathname, isEmployeePortal);
    
    return (
        <div className={`
                w-full h-16 flex items-center justify-end absolute top-0 left-0 z-10
                bg-white border-b
                ${isEmployeePortal ? "md:pl-[14.5%] pl-0" : isSidebarOpen ? "pl-[14.5%]" : "pl-14"}
            `}
        >
            {
                !location.pathname.includes("/employee-portal") && (
                    <div className={`${!location.pathname.includes("/setting") ? "w-full" : "w-[85%] border-b"} h-full flex items-center justify-between px-6 space-x-6`}>
                        <div className="flex items-center justify-start space-x-2">
                            <button
                                type="button"
                                onClick={customBackHandler || (() => navigate(-1))}
                                className="p-1 rounded-md hover:bg-gray-100"
                                aria-label="Back"
                            >
                                <CaretLeft size={20} />
                            </button>
                            {breadcrumbs.map((crumb, idx, arr) => {
                                const isLast = idx === arr.length - 1;
                                return (
                                    <div key={`${crumb.label}-${idx}`} className="flex items-center space-x-2">
                                        <span className={`text-sm ${isLast ? "font-semibold text-black" : "text-gray-500"}`}>
                                            {crumb.label}
                                        </span>
                                        {!isLast && <span className="text-gray-400">/</span>}
                                    </div>
                                );
                            })}
                        </div>
                        <div className="h-full w-1/4 flex items-center justify-start space-x-4">
                            {/* Hamburger menu button for admin (mobile) */}
                            <button
                                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                className="md:hidden p-2 rounded-md hover:bg-gray-100"
                            >
                                <List className="text-2xl text-gray-700" />
                            </button>

                            <ReuseableInput
                                id="search"
                                name="search"
                                placeholder="Search employees, documents..."
                                required
                                isIcon={true}
                                iconFor={"search"}
                            />
                        </div>
                        <div className="w-fit flex items-center justify-center h-full space-x-2">
                            <button
                                className="bg-white border p-2 rounded-md"
                                onClick={() => setShowCalculator(!showCalculator)}
                            >
                                <CalculatorIcon className="text-2xl text-[#1C1C1C80]" />
                            </button>
                            <button
                                className="bg-white border p-2 rounded-md"
                                onClick={() => setShowCalculator(!showCalculator)}
                            >
                                <Bell className="text-2xl text-[#1C1C1C80]" />
                            </button>
                            <div className="px-3 py-2 flex items-center justify-between border rounded-md space-x-5">
                                <h1>{user?.organization?.organizationDetail?.name}</h1>
                                <button onClick={() => setShowProfilePopup(!showProfilePopup)} className="flex items-center justify-center">
                                    <CaretUpDown size={20} />
                                </button>
                            </div>
                            {/* <div className="py-0.5 px-2 flex items-center justify-center border rounded-md space-x-3">
                                <button onClick={() => setShowProfilePopup(!showProfilePopup)} className="h-8 w-8 rounded-md bg-blue-500 flex items-center justify-center">
                                    <User className="text-white text-base" />
                                </button>
                                <div className="flex flex-col items-start justify-start text-xs">
                                    <h1 className="text-sm font-medium">{user?.name}</h1>
                                    <p className="text-xs">{user?.email}</p>
                                </div>
                            </div> */}
                        </div>
                    </div>
                )
            }

            {
                location.pathname.includes("/employee-portal") && (
                    <div className={`${!location.pathname.includes("/setting") ? "w-full" : "w-[85%] border-b"} h-full flex items-center justify-between px-6 space-x-6`}>
                        <div className="flex items-center justify-start space-x-2">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="p-1 rounded-md hover:bg-gray-100"
                                aria-label="Back"
                            >
                                <CaretLeft size={20} />
                            </button>
                            {breadcrumbs.map((crumb, idx, arr) => {
                                const isLast = idx === arr.length - 1;
                                return (
                                    <div key={`${crumb.label}-${idx}`} className="flex items-center space-x-2">
                                        <span className={`text-sm ${isLast ? "font-semibold text-black" : "text-gray-500"}`}>
                                            {crumb.label}
                                        </span>
                                        {!isLast && <span className="text-gray-400">/</span>}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="h-full flex items-center justify-start space-x-4">
                            {/* Hamburger menu button for mobile */}
                            <button
                                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                className="md:hidden p-2 rounded-md hover:bg-gray-100"
                            >
                                <List className="text-2xl text-gray-700" />
                            </button>
                            <ReuseableInput
                                id="search"
                                name="search"
                                placeholder="Search..."
                                required
                                isIcon={true}
                                iconFor={"search"}
                            />
                        </div>
                        <div className="w-fit flex items-center justify-center h-full space-x-2">
                            <button
                                className="bg-blue-td-50 p-2 rounded-md"
                                onClick={() => setShowCalculator(!showCalculator)}
                            >
                                <Bell className="text-2xl text-blue-td-600" />
                            </button>

                            <div className="py-2 px-3 flex items-center justify-center border rounded-md">
                                <h1>{user?.organization?.organizationDetail?.name || "TEKYDOCT SDN BHD"}</h1>
                            </div>
                        </div>
                    </div>
                )
            }
   
            {showProfilePopup && (
                <div className="absolute top-full right-5 z-50 bg-white shadow-lg rounded-lg border border-gray-200 w-72">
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
                                <span className="text-xs font-medium">{user?.employeeId ? user?.employeeId : user?.userId}</span>
                            </div>
                            <div className="w-full flex flex-col justify-start items-start">
                                <p className="text-xs font-light">Organisation ID:</p>
                                <span className="text-xs font-medium">{user?.organization?.organizationDetail?.organizationId ? user?.organization?.organizationDetail?.organizationId : user?.organizationDetail?.organizationId}</span>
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
