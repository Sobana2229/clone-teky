import { Pencil } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import SalaryDetails from "../../../component/formAddEmployees/salaryDetails";
import { useParams } from "react-router-dom";

function SalaryEmployeeDetail() {
  const { id } = useParams();
  const [showSalaryDetail, setShowSalaryDetail] = useState(false);
  const [isRevise, setIsRevise] = useState(false);

  const handleCancel = () => {
    setShowSalaryDetail(false);
    setIsRevise(false);
  }
  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start p-5`}>
      {showSalaryDetail ? (
        <div className="w-full flex items-center justify-center">
          <SalaryDetails cancel={handleCancel} uuid={id}  isRevise={isRevise} />
        </div>
      ) : (
        <div className="flex flex-col space-y-5 items-center justify-start space-x-2">
          <div className="w-full flex items-center justify-start">
            <p>Salary Details</p>
            <button onClick={() => setShowSalaryDetail(!showSalaryDetail)}><Pencil className="text-base" /></button>
          </div>
          <div className="w-full">
            <button className="bg-purple-600 text-white px-10 py-3 rounded-md" onClick={() => {
              setIsRevise(!isRevise)
              setShowSalaryDetail(!showSalaryDetail)
            }}>Revise</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SalaryEmployeeDetail;