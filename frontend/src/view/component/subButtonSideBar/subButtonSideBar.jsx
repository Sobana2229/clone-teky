import { Link, useLocation } from "react-router-dom";

function SubButtonSideBar({ title = "", to = undefined}) {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      className={`w-full flex items-center justify-between p-1 duration-300 ease-in-out group rounded-md mt-2 relative ${
        isActive ? "text-white" : "text-[#ADADAD]"
      }`}
    >
      {isActive && (
        <div className="absolute left-[18px] top-1/2 -translate-y-1/2 w-[6px] h-7 rounded-full bg-white" />
      )}
      <div className="flex items-start justify-center space-x-3">
        <h1
          className={`text-sm font-medium ps-8 ${
            isActive ? "" : ""}
          `}
        >
          {title}
        </h1>
      </div>
    </Link>
  );
}

export default SubButtonSideBar;
