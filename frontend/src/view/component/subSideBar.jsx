import { Briefcase, Calendar, CalendarCheck, Receipt, Users } from "@phosphor-icons/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

// this sub sidebar is copy from detail employee page
function SubSideBar() {
    const [activeTab, setActiveTab] = useState("Reimbursement");

    const navigate = useNavigate();


    const sidebarApprovall = [
        { title: "Reimbursement", to: "/reimbursement", icon: <Receipt size={20} />},
        { title: "Salary Revision", to: "/salary-revision", icon: <Briefcase size={20} />},
        { title: "Leave", to: "/leave-approval", icon: <Calendar size={20} />},
        { title: "Attendance", to: "/regularization-attendance", icon: <CalendarCheck size={20} />},
    ];

    return (
        <div className="w-80 bg-white border-r flex flex-col py-6">
            <h1 className="text-3xl font-medium text-[#0F172A] ps-6 pb-6">Approvals</h1>
            <nav className="flex flex-col space-y-1 px-4">
                {sidebarApprovall.map(({title, to, icon}, index) => {

                    return (
                        <button
                            key={index}
                            onClick={
                                () => {
                                    setActiveTab(title)
                                    navigate(to)
                            }}
                            className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors space-x-2 
                                ${activeTab === title
                                ? 'bg-blue-50 text-blue-600'
                                : 'text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            {icon}
                            <p>{title}</p>
                        </button>
                    );
                })}
            </nav>
        </div>
    )
}

export default SubSideBar;
