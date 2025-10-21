import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import UploadFormFileMapping from '../../../uploadFormFileMapping';
import salaryComponentStoreManagements from '../../../../../store/tdPayroll/setting/salaryComponent';
import payrunStoreManagements from '../../../../../store/tdPayroll/payrun';
import { toast } from "react-toastify";
import { CustomToast } from '../../../customToast';

function PriorPayrunPayInformation({ setShowPrior, setActiveTab }) {
  const { fetchSalaryComponent, salaryComponentAll } = salaryComponentStoreManagements();
  const { createPriorPayrunDetail, getPayrunData, priorPayrunPeriod, createPriorPayrun } = payrunStoreManagements();
  const [periods, setPeriods] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [formDataArray, setFormDataArray] = useState([]);

  useEffect(() => {
    if (!salaryComponentAll) {
      const access_token = localStorage.getItem('accessToken');
      fetchSalaryComponent(access_token, 'all');
    }
  }, [salaryComponentAll, fetchSalaryComponent]);

  useEffect(() => {
    if (!priorPayrunPeriod) {  //  ["April, 2025"]
      const access_token = localStorage.getItem('accessToken');
      getPayrunData(access_token, {}, 'prior-payrun-period');
    }
  }, []);

  useEffect(() => {
    const end = dayjs();
    const start = dayjs().year(end.year()).month(3).date(1);
    const list = [];
    let cursor = start;
    while (cursor.isBefore(end) || cursor.isSame(end, 'month')) {
      list.push(cursor.format('MMMM, YYYY'));
      cursor = cursor.add(1, 'month');
    }
    setPeriods(list);
  }, []);

  const handleUploadNow = period => {
    setSelectedPeriod(period);
  };

  const handleCancel = () => {
    setShowPrior(false);
  };

  const handleSubmit = async () => {
    const access_token = localStorage.getItem("accessToken");
    const response = await createPriorPayrun(access_token)
    if(response){
      const params = {
        limit: 10, 
        page: 1,
      };
      await getPayrunData(access_token, params, "history");
      toast(<CustomToast message={response} status={"success"} />, {
        autoClose: 3000,
        closeButton: false,
        hideProgressBar: true,
        position: "top-center",
        style: {
          background: 'transparent',
          boxShadow: 'none',
          padding: 0
        }
      });
      handleCancel();
    }
  };


  const handleBack = () => {
    setSelectedPeriod(null);
  };

  const handleMappingChange = newMappingArray => {
    setFormDataArray(newMappingArray);
  };

  const handleNext = async ({ file, savePrefs }) => {
    const fullFormData = [
      ...formDataArray,
    ];
    const payload = {
      data: fullFormData,
      savePrefs,
      period: selectedPeriod
    }
    const access_token = localStorage.getItem("accessToken");
    const response = await createPriorPayrunDetail(payload, access_token)
    if(response){
      await getPayrunData(access_token, {}, 'prior-payrun-period');
      toast(<CustomToast message={response} status={"success"} />, {
        autoClose: 3000,
        closeButton: false,
        hideProgressBar: true,
        position: "top-center",
        style: {
          background: 'transparent',
          boxShadow: 'none',
          padding: 0
        }
      });
      setSelectedPeriod(null);
    }
  }

  return (
    <div className="pb-10">
      {selectedPeriod == null ? (
        <>
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 text-gray-800 mb-6 flex items-center gap-2">
            <span className="text-yellow-500">&#9888;</span>
            Investment details and perquisite details of all employees, including terminated employees should be added before uploading Pay Information. For terminated employees, the declarations made here will be taken into consideration for Form 16.
          </div>
          <p className="mb-6">Upload the salary statement details for all the employees for the following periods.</p>
          <div className="flex flex-col gap-4 mb-8">
            {periods.map(period => {
              const isDone = priorPayrunPeriod?.includes(period);
              return (
                <div
                  key={period}
                  className="flex justify-between items-center bg-white border rounded px-6 py-4"
                >
                  <span>{period}</span>
                  <button
                    className={`flex items-center border rounded px-4 py-2 ${
                      isDone
                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                        : 'text-blue-600 hover:bg-blue-50'
                    }`}
                    onClick={() => !isDone && handleUploadNow(period)}
                    disabled={isDone}
                  >
                    {isDone ? 'Done' : 'Upload Now'}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="flex gap-4 mt-8">
            <button onClick={handleSubmit}  className="bg-blue-600 text-white px-4 py-2 rounded">Save and Continue</button>
            <button onClick={handleCancel} className="border px-4 py-2 rounded">Set up Later</button>
          </div>
        </>
      ) : (
        <UploadFormFileMapping
          onCancel={handleCancel}
          onBack={handleBack}
          onNext={handleNext}
          dataSelecttion={salaryComponentAll}
          onMappingChange={handleMappingChange}
        />
      )}
    </div>
  );
}

export default PriorPayrunPayInformation;
