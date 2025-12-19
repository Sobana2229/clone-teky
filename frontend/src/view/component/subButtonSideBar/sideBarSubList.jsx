import SubButtonSideBar from "./subButtonSideBar";
function SideBarSubList({ subNavbarTitle = [], isSidebarOpen, isEmployeePortal=false }) {        
  return (
    <div className="w-full h-fit flex flex-col items-center justify-center relative">
      {isSidebarOpen && subNavbarTitle?.length > 0 && (
        <div className={`absolute left-[18px] top-2 bottom-2 w-[6px] rounded-full ${
          isEmployeePortal ? "bg-[#1C1C1C] border border-[#6B6B6B]" : "bg-[#1C1C1C0D] border border-[#1C1C1C0D]"}`} />
      )}
      {isSidebarOpen &&
        subNavbarTitle.map((item, index) => (
          <SubButtonSideBar key={index} title={item.title} to={item.to} />
        ))}
    </div>
  );
}

export default SideBarSubList;
