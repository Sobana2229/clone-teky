import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import zohoStore from "../../store/zohoStoreManagement";
import LoadingIcon from "../component/loadingIcon";
import WeeklyNavigator from "../component/weeklyNavigator";
import TableReusable from "../component/tableReusable";
import TableReusableStikcyRows from "../component/tableReusableStickyRows";

dayjs.extend(isoWeek);

function LossOfPayDetails() {
  const navigate = useNavigate();
  const {pathname} = useLocation();
  const { dataLossOfPayDetails, loading, fetchLossOfPayDetails } = zohoStore();
  const [weekOffset, setWeekOffset] = useState(0);
  const baseStart = dayjs().startOf("week");
  const startDate = baseStart.add(weekOffset * 7, "day");
  const endDate = startDate.add(6, "day");
  const [isDays, setIsDays] = useState(false);

  useEffect(() => {
    if(dataLossOfPayDetails.length === 0){
      const token = localStorage.getItem("zoho_access_token");
      fetchLossOfPayDetails(token, {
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

    fetchLossOfPayDetails(token, {
      startDate: newStart.format("DD-MMM-YYYY"),
      endDate: newEnd.format("DD-MMM-YYYY"),
    }, search);
  };

  return (
    <div
      className={`w-full h-screen flex flex-col pt-14 px-2`}
    >
      <div className="w-full">
        <WeeklyNavigator
          startDate={startDate}
          endDate={endDate}
          onWeekChange={handleWeekChange}
          filter="dayHour"
          setIsDays={setIsDays}
          isDays={isDays}
        />
      </div>
      { (dataLossOfPayDetails?.formatingDatahour?.length <= 0 || dataLossOfPayDetails?.message) ? (
        <div className="flex h-full items-center justify-center space-x-5">
          {/* Empty state */}
          <div className="text-center">
            <p className="text-lg font-medium text-gray-600">No attendance data available</p>
            <p className="text-sm text-gray-500">Try selecting a different week</p>
          </div>
        </div>
      ) : (
        <div className="w-full">
          <div className="w-full bg-white">
            <div className="w-full bg-white rounded-lg shadow-sm">
              {loading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="h-20 w-20">
                    <LoadingIcon color="#3F8DFB" />
                  </div>
                </div>
              ) : (
                !dataLossOfPayDetails?.message && (
                  <div className="w-full flex relative">
                    <TableReusable data={dataLossOfPayDetails} tableFor="lossOfPayDetails" />
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LossOfPayDetails;