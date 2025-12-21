import { useParams, useNavigate, useLocation } from "react-router-dom";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import LoanDetail from "../../component/loan/loanDetail";
import { useEffect, useMemo, useState } from "react";

function LoanEmployeePortalDetail() {
    const { getLoanByUuid, loanDataByUuid } = loanStoreManagements();
    const [tempUuid, setTempUuid] = useState("");
    const { id: uuid } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    
    const isAdvanceSalary = location.pathname.includes("/advance-salary");

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        const fetchListAndDetail = async () => {
            // Fetch list (sidebar)
            const listType = isAdvanceSalary ? "employee-portal-advance-salary" : "employee-portal-loan";
            await getLoanByUuid(access_token, null, listType);

            // Fetch detail payment schedule for selected uuid
            if (uuid) {
                await getLoanByUuid(access_token, uuid, "loan-payment");
                setTempUuid(uuid);
            }
        };
        fetchListAndDetail();
    }, [uuid, isAdvanceSalary, getLoanByUuid]);
    
    const handleView = (loanUuid) => {
        setTempUuid(loanUuid);
        const basePath = isAdvanceSalary ? "/employee-portal/advance-salary" : "/employee-portal/loan";
        navigate(`${basePath}/${loanUuid}`);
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
            isAdvance={isAdvanceSalary}
            loanNameUuid={null}
            isLoanEmployeePortal={true}
        />
    );
}

export default LoanEmployeePortalDetail;