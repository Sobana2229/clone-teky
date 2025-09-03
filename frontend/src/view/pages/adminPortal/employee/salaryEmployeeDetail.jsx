import { Pencil } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import SalaryDetails from "../../../component/formAddEmployees/salaryDetails";
import { useParams } from "react-router-dom";

function SalaryEmployeeDetail() {
  const { id } = useParams();
  const [showSalaryDetail, setShowSalaryDetail] = useState(false);
  const handleCancel = () => {
    setShowSalaryDetail(false);
  }
  return (
    <div className={`w-full h-screen flex flex-col items-start justify-start p-5`}>
      {showSalaryDetail ? (
        <div className="w-full flex items-center justify-center">
          <SalaryDetails cancel={handleCancel} uuid={id} />
        </div>
      ) : (
        <div className="flex items-center justify-start space-x-2">
          <p>Salary Details</p>
          <button onClick={() => setShowSalaryDetail(!showSalaryDetail)}><Pencil className="text-base" /></button>
        </div>
      )}
    </div>
  );
}

export default SalaryEmployeeDetail;