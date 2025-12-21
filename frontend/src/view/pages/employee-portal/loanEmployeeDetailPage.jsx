import { useParams, useNavigate, useLocation } from "react-router-dom";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import LoanDetail from "../../component/loan/loanDetail";
import { useEffect, useState } from "react";

function LoanEmployeePortalDetail() {
    const { getLoanByUuid, loanDataByUuid } = loanStoreManagements();
    const [tempUuid, setTempUuid] = useState("");
    const { id: uuid } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    
    const isAdvanceSalary = location.pathname.includes("/advance-salary");

    useEffect(() => {
        setTempUuid(uuid);
        const fetchLoanDetail = async () => {
            const access_token = localStorage.getItem("accessToken");
            await getLoanByUuid(access_token, uuid)
        }
        fetchLoanDetail();
    }, [uuid]);
    
    const handleView = (loanUuid) => {
        setTempUuid(loanUuid);
        const basePath = isAdvanceSalary ? "/employee-portal/advance-salary" : "/employee-portal/loan";
        navigate(`${basePath}/${loanUuid}`);
    };

    return (
        <LoanDetail
            data={loanDataByUuid?.[0]}
            dataList={loanDataByUuid}
            tempUuid={tempUuid}
            handleView={handleView}
            setIsUpdate={null}
            setSelectedLoanData={null}
            isAdvance={isAdvanceSalary}
            loanNameUuid={null}
            isLoanEmployeePortal={true}
        />
    );
}

export default LoanEmployeePortalDetail;