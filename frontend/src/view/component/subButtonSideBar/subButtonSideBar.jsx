import { Link, useLocation } from "react-router-dom";

function SubButtonSideBar({ title = "", to = undefined, isEmployeePortal=false}) {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      className={`w-full flex items-center justify-between p-1 duration-300 ease-in-out group rounded-md mt-2 relative`}
    >
      {isActive && (
        <div className={`absolute left-[18px] top-1/2 -translate-y-1/2 w-[6px] h-7 rounded-full ${
          !isEmployeePortal ? "bg-[#1C1C1C]" : "bg-white"
        }`} />
      )}
      <div className="flex items-start justify-center space-x-3">
        <h1
          className={`text-sm font-medium ps-8 ${
            !isEmployeePortal 
              ? (isActive ? "text-[#1C1C1C]" : "text-[#ADADAD]")
              : (isActive ? "text-white" : "text-[#ADADAD]")
          }`}
        >
          {title}
        </h1>
      </div>
    </Link>
  );
}

export default SubButtonSideBar;
