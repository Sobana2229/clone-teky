import { useParams, useNavigate } from "react-router-dom";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import LoanDetail from "../../component/loan/loanDetail";
import { useEffect, useMemo, useState } from "react";

function AdvanceSalaryEmployeePortalDetail() {
    const { getLoanByUuid, loanDataByUuid } = loanStoreManagements();
    const [tempUuid, setTempUuid] = useState("");
    const { id: uuid } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        const fetchListAndDetail = async () => {
            // Fetch list for sidebar
            await getLoanByUuid(access_token, null, "employee-portal-advance-salary");
            // Fetch detail schedule for selected uuid
            if (uuid) {
                await getLoanByUuid(access_token, uuid, "loan-payment");
                setTempUuid(uuid);
            }
        };
        fetchListAndDetail();
    }, [uuid, getLoanByUuid]);
    
    const handleView = (loanUuid) => {
        setTempUuid(loanUuid);
        navigate(`/employee-portal/advance-salary/${loanUuid}`);
    };

    const selectedLoanData = useMemo(() => {
        if (Array.isArray(loanDataByUuid)) {
            return loanDataByUuid.find((loan) => loan?.uuid === tempUuid) || loanDataByUuid[0];
        }
        return null;
    }, [loanDataByUuid, tempUuid]);

    return (
        <LoanDetail
            data={selectedLoanData}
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