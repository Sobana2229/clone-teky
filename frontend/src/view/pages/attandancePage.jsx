import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import zohoStore from "../../store/zohoStoreManagement";
import LoadingIcon from "../component/loadingIcon";
import WeeklyNavigator from "../component/weeklyNavigator";

dayjs.extend(isoWeek);

function AttandancePage() {
  const navigate = useNavigate();
  const { dataAttandancePayroll, loading, fetchZohoAttandancePayroll } = zohoStore();
  const [weekOffset, setWeekOffset] = useState(0);
  const baseStart = dayjs().startOf("isoWeek");
  const startDate = baseStart.add(weekOffset * 7, "day");
  const endDate = startDate.add(6, "day");

  React.useEffect(() => {
    const token = localStorage.getItem("zoho_access_token");
    fetchZohoAttandancePayroll(token, {
      startDate: startDate.format("DD-MMM-YYYY"),
      endDate: endDate.format("DD-MMM-YYYY"),
    });
  }, []);

  const handleWeekChange = (delta) => {
    const newOffset = weekOffset + delta;
    setWeekOffset(newOffset);

    const newStart = baseStart.add(newOffset * 7, "day");
    const newEnd = newStart.add(6, "day");
    const token = localStorage.getItem("zoho_access_token");

    fetchZohoAttandancePayroll(token, {
      startDate: newStart.format("DD-MMM-YYYY"),
      endDate: newEnd.format("DD-MMM-YYYY"),
    });
  };

  return (
    <div
      className={`w-full h-screen flex ${
        dataAttandancePayroll?.length > 0 ? "items-start" : "items-center"
      } justify-center`}
    >
      {loading ? (
        <div className="w-full h-full flex items-center justify-center">
          <div className="h-20 w-20">
            <LoadingIcon color="#3F8DFB" />
          </div>
        </div>
      ) : dataAttandancePayroll?.length <= 0 ? (
        <div className="flex h-full items-center justify-center space-x-5">
          {/* Empty state */}
          <div className="text-center">
            <p className="text-lg font-medium text-gray-600">No attendance data available</p>
            <p className="text-sm text-gray-500">Try selecting a different week</p>
          </div>
        </div>
      ) : (
        <div className="w-full">
          <div className="w-full bg-white border-b pt-2 border-gray-200">
            <div className="px-6 py-3">
              <h1 className="text-xl font-bold text-gray-800">Employee Attendance</h1>
              <p className="text-sm text-gray-500">
                {startDate.format("MMM DD")} - {endDate.format("MMM DD, YYYY")}
              </p>
            </div>
          </div>
          <div className="w-full bg-white">
            <WeeklyNavigator
              startDate={startDate}
              endDate={endDate}
              onWeekChange={handleWeekChange}
            />
            <div className="w-full bg-white rounded-lg shadow-sm">
              <div className="overflow-x-auto">
                <table className="table-auto min-w-max divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Employee
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Total Worked Hours
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Expected Payable Hours
                      </th>
                      
                      <th
                        scope="col"
                        colSpan="3"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200"
                      >
                        Payable Hours
                      </th>
                      
                      <th
                        scope="col"
                        colSpan="3"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200"
                      >
                        Expected Working Hours
                      </th>
                      
                      <th
                        scope="col"
                        colSpan="4"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200"
                      >
                        Paid Off
                      </th>
                      
                      <th
                        scope="col"
                        colSpan="3"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200"
                      >
                        Unpaid Off
                      </th>
                      
                      <th
                        scope="col"
                        colSpan="3"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200"
                      >
                        Overtime
                      </th>
                    </tr>
                    
                    <tr className="bg-gray-50">
                      <th scope="col" className="px-6 py-2"></th>
                      <th scope="col" className="px-6 py-2"></th>
                      <th scope="col" className="px-6 py-2"></th>
                      
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Worked Hours</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Paid Off</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Total</th>
                      
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Present</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">On Duty</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Total</th>
                      
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Leave</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Holidays</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Weekends</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Total</th>
                      
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Leave</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Deviation</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Total</th>
                      
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Weekends</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Holidays</th>
                      <th scope="col" className="px-2 py-2 text-xs font-medium text-gray-500 text-center">Other</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {dataAttandancePayroll?.map((data, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center justify-start space-x-3">
                            <div className="font-medium text-gray-900">
                              {data?.employeeDetails?.id}
                            </div>
                            <div className="text-gray-600">
                              {data?.employeeDetails["first name"]}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data?.attendanceDetails}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.expectedPayableHours || "28:00"} 
                        </td>
                        
                        {/* Payable Hours */}
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.payableHours?.workedHours || "00:00"}
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.payableHours?.paidOff || "04:00"}
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.payableHours?.total || "04:00"}
                        </td>
                        
                        {/* Expected Working Hours */}
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.expectedWorkingHours?.present || "00:00"}
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.expectedWorkingHours?.onDuty || "00:00"}
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.expectedWorkingHours?.total || "00:00"}
                        </td>
                        
                        {/* Paid Off */}
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.paidOff?.leave || "00:00"}
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.paidOff?.holidays || "00:00"}
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.paidOff?.weekends || "04:00"}
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.paidOff?.total || "04:00"}
                        </td>
                        
                        {/* Unpaid Off */}
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.unpaidOff?.leave || "00:00"} 
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.unpaidOff?.deviation || "06:00"}
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          {data.unpaidOff?.total || "06:00"}
                        </td>
                        
                        {/* Overtime */}
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          <span className="text-green-500">{data.overtime?.weekends || "00:00"}</span>
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          <span className="text-green-500">{data.overtime?.holidays || "00:00"}</span>
                        </td>
                        <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                          <span className="text-green-500">{data.overtime?.other || "00:00"}</span>
                        </td>
                      </tr>
                    ))}
                    
                    {/* Total row */}
                    <tr className="bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        Total
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        15:09
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        336:00
                      </td>
                      
                      {/* Payable Hours Totals */}
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        06:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        48:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        54:00
                      </td>
                      
                      {/* Expected Working Hours Totals */}
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        06:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        00:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        06:00
                      </td>
                      
                      {/* Paid Off Totals */}
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        00:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        00:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        48:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        48:00
                      </td>
                      
                      {/* Unpaid Off Totals */}
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        00:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        90:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-gray-900 font-medium">
                        90:00
                      </td>
                      
                      {/* Overtime Totals */}
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-green-500 font-medium">
                        00:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-green-500 font-medium">
                        00:00
                      </td>
                      <td className="px-2 py-4 whitespace-nowrap text-center text-sm text-green-500 font-medium">
                        00:00
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AttandancePage;