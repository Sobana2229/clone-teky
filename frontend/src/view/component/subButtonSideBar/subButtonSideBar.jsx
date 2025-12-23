import { Link, useLocation } from "react-router-dom";

function SubButtonSideBar({ title = "", to = undefined, isEmployeePortal=false}) {
  const location = useLocation();

  const normalizeEmployeePath = (path) => {
    if (!path) return path;
    if (path.startsWith("/employee-portal/loan/")) return "/employee-portal/loan";
    if (path.startsWith("/employee-portal/advance-salary/")) return "/employee-portal/advance-salary";
    return path;
  };

  const isActive = normalizeEmployeePath(location.pathname) === to;
  return (
    <Link
      to={to}
      className={`w-full flex items-center justify-between p-1 duration-300 ease-in-out group rounded-md mt-2 relative`}
    >
      {isActive && (
        <div className={`absolute left-[19px] top-[55%] -translate-y-1/2 w-[4px] rounded-full ${
          !isEmployeePortal ? "bg-[#1C1C1C] h-7" : "bg-[#1C1C1C] h-[25px]"
        }`} />
      )}
      <div className={`flex items-start justify-start flex-1 ml-7 mr-2 p-1 rounded-md ${
        isActive 
          ? "bg-[rgba(28,28,28,0.05)]" 
          : "group-hover:bg-[rgba(28,28,28,0.05)]"
      }`}>
        <h1
          className={
            `text-sm font-medium ps-1 ${
              !isActive
                ? "text-[#ADADAD]"
                : isEmployeePortal
                  ? "text-white"
                  : "text-[#1C1C1C]"
            }`
          }
        >
          {title}
        </h1>
      </div>
    </Link>
  );
}

export default SubButtonSideBar;