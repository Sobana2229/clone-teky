import SubButtonSideBar from "./subButtonSideBar";
function SideBarSubList({ subNavbarTitle = [], isSidebarOpen, isEmployeePortal=false }) {        
  return (
    <div className="w-full h-fit flex flex-col items-center justify-center relative">
      {isSidebarOpen && subNavbarTitle?.length > 0 && (
        <div className={`absolute left-[18px] top-2 p-0.5 w-[6px] rounded-full ${
          isEmployeePortal ? "bg-white border border-white bottom-0" : "bg-[#1C1C1C0D] border border-[#1C1C1C0D] bottom-2 "}`} />
      )}
      {isSidebarOpen &&
        subNavbarTitle.map((item, index) => (
          <SubButtonSideBar key={index} title={item.title} to={item.to} isEmployeePortal={isEmployeePortal}/>
        ))}
    </div>
  );
}

export default SideBarSubList;
