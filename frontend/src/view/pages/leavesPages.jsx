import { useLocation } from "react-router-dom";
import zohoStore from "../../store/zohoStoreManagement";
import { useEffect, useState } from "react";
import LoadingIcon from "../component/loadingIcon";
import TableReusable from "../component/tableReusable";
import WeeklyNavigator from "../component/weeklyNavigator";
import dayjs from "dayjs";

function LeavesPages() {
  const { fetchZohoLeavesPayroll, dataLeavesPayroll, loading } = zohoStore();
  const {pathname} = useLocation();
  const [weekOffset, setWeekOffset] = useState(0);
  const baseStart = dayjs().startOf("week");
  const startDate = baseStart.add(weekOffset * 7, "day");
  const endDate = startDate.add(6, "day");

  useEffect(() => {
    if(dataLeavesPayroll.length === 0){
      const token = localStorage.getItem("zoho_access_token");
      fetchZohoLeavesPayroll(token, {
        startDate: startDate.format("DD-MMM-YYYY"),
        endDate: endDate.format("DD-MMM-YYYY"),
      });
    }
  }, [pathname]);

  const handleWeekChange = (delta) => {
    const newOffset = weekOffset + delta;
    setWeekOffset(newOffset);

    const newStart = baseStart.add(newOffset * 7, "day");
    const newEnd = newStart.add(6, "day");
    const token = localStorage.getItem("zoho_access_token");

    fetchZohoLeavesPayroll(token, {
      startDate: newStart.format("DD-MMM-YYYY"),
      endDate: newEnd.format("DD-MMM-YYYY"),
    });
  };
  return (
    <div
      className={`w-full h-screen flex ${
        dataLeavesPayroll?.length < 15 ? "items-start" : "items-center"
      } justify-center pt-14 px-2`}
    >
      {loading ? (
        <div className="w-full h-full flex items-center justify-center">
          <div className="h-20 w-20">
            <LoadingIcon color="#3F8DFB" />
          </div>
        </div>
      ) : dataLeavesPayroll?.length <= 0 ? (
        <div className="flex flex-col h-full items-center justify-center space-x-5">
          <WeeklyNavigator
            startDate={startDate}
            endDate={endDate}
            onWeekChange={handleWeekChange}
          />
          {/* Empty state */}
          <div className="text-center">
            <p className="text-lg font-medium text-gray-600">No leaves data available</p>
            <p className="text-sm text-gray-500">Try selecting a different week</p>
          </div>
        </div>
      ) : (
        <div className="w-full">
          <div className="w-full bg-white">
            <WeeklyNavigator
              startDate={startDate}
              endDate={endDate}
              onWeekChange={handleWeekChange}
            />
            <div className="w-full bg-white rounded-lg shadow-sm">
                <TableReusable data={dataLeavesPayroll} tableFor="leavesPages" isTableFull={true} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LeavesPages;