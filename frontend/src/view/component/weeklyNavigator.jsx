import React from "react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);

const WeeklyNavigator = ({ startDate, endDate, onWeekChange }) => {
  return (
    <div className="flex items-center justify-center bg-gray-100 p-4 rounded">
      <button
        onClick={() => onWeekChange(-1)}
        className="text-gray-600 px-3 text-2xl"
      >
        &lt;
      </button>

      <div className="mx-6 text-center">
        <div className="font-semibold text-lg">
          {startDate.format("DD-MMM-YYYY")} - {endDate.format("DD-MMM-YYYY")}
        </div>
      </div>

      <button
        onClick={() => onWeekChange(+1)}
        className="text-gray-600 px-3 text-2xl"
      >
        &gt;
      </button>
    </div>
  );
};

export default WeeklyNavigator;