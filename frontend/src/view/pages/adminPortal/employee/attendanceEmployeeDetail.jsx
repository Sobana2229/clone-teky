import AttendanceCalender from "../../../component/employee/attendanceCalender";

function AttendanceEmployeeDetail({dataEmployeePersonalDetail}) {
  return (
    <div className="w-full h-screen bg-gray-100 flex items-center justify-center">
      <AttendanceCalender 
        employeeUuid={dataEmployeePersonalDetail?.Employee?.uuid} 
      />
    </div>
  );
}

export default AttendanceEmployeeDetail;