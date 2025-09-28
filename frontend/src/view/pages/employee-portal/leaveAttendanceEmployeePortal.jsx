import AttendanceCalender from "../../component/employee/attendanceCalender";

function LeaveAttendanceEmployeePortal() {
    return (
        <div className="w-full h-screen bg-gray-100 flex items-center justify-center">
            <AttendanceCalender 
                isEmployeePortal={true}
            />
        </div>
    );
}

export default LeaveAttendanceEmployeePortal;