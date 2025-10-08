import LeaveEmployee from "../../component/employee/leaveEmployee";

function LeaveApproval() {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <LeaveEmployee fetchType={"all"} />
      </div>
    );
}

export default LeaveApproval;