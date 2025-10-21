import React, { useState, useEffect } from "react";
import dayjs from "dayjs";
import { Link } from "react-router-dom";
import UploadFormFile from "../../../uploadFormFile";

function PriorPayrunPayInformation({setShowPrior}) {
  const [periods, setPeriods] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState(null);

  useEffect(() => {
    // hitung mulai April tahun ini sampai bulan sekarang
    const end = dayjs();
    const year = end.year();
    const start = dayjs().year(year).month(3).date(1); // April 1
    const list = [];
    let cursor = start;
    while (cursor.isBefore(end) || cursor.isSame(end, "month")) {
      list.push(cursor.format("MMMM, YYYY"));
      cursor = cursor.add(1, "month");
    }
    setPeriods(list);
  }, []);

  const handleShowUploadForm = (period = null) => {
    setSelectedPeriod(period);
  };

  return (
    <div className="pb-10">
      {selectedPeriod == null ? (
        <>
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 text-gray-800 text-sm mb-6 flex items-center gap-2">
            <span className="text-yellow-500 mr-2">&#9888;</span>
            Investment details and perquisite details of all employees, including terminated employees should be added before uploading Pay Information. For terminated employees, the declarations made here will be taken into consideration for Form 16.
          </div>

          <p className="mb-6">
            Upload the salary statement details for all the employees for the following periods.
          </p>

          <div className="flex flex-col gap-4 mb-8">
            {periods.map(period => (
              <div key={period} className="flex justify-between items-center bg-white rounded border border-gray-200 px-6 py-4">
                <span className="text-gray-700">{period}</span>
                <button 
                  className="flex items-center text-blue-600 border border-blue-600 rounded px-4 py-2 hover:bg-blue-50 transition"
                  onClick={() => handleShowUploadForm(period)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="mr-2">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h8a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Upload Now
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-4 mt-8">
            <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Save and Continue</button>
            <button onClick={() => setShowPrior(false)} className="border border-gray-400 px-4 py-2 rounded hover:bg-gray-100">Set up Later</button>
          </div>
        </>
      ) : (
        <UploadFormFile 
          handleShowForm={() => handleShowUploadForm(null)} 
          sampleFile="prior-payrun" 
        />
      )}
    </div>
  );
}

export default PriorPayrunPayInformation;
