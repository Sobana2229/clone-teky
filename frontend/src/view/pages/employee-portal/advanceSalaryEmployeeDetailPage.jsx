import { useParams, useNavigate } from "react-router-dom";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import LoanDetail from "../../component/loan/loanDetail";
import { useEffect, useState } from "react";

function AdvanceSalaryEmployeePortalDetail() {
    const { getLoanByUuid, loanDataByUuid } = loanStoreManagements();
    const [tempUuid, setTempUuid] = useState("");
    const { id: uuid } = useParams();
    const navigate = useNavigate();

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
        navigate(`/employee-portal/advance-salary/${loanUuid}`);
    };

    return (
        <LoanDetail
            data={loanDataByUuid?.[0]}
            dataList={loanDataByUuid}
            tempUuid={tempUuid}
            handleView={handleView}
            setIsUpdate={null}
            setSelectedLoanData={null}
            isAdvance={true}
            loanNameUuid={null}
            isLoanEmployeePortal={true}
        />
    );
}

export default AdvanceSalaryEmployeePortalDetail;