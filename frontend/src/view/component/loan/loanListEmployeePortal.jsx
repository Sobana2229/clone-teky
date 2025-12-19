import FilterPage from "../filterPage";
import LoanForm from "./loanForm";
import { useEffect, useState } from "react";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import TableReusable from "../setting/tableReusable";
import { advanceSalaryEmployeePortalHeaders, loanEmployeePortalHeaders, loanHeaders } from "../../../../data/dummy";
import PaginationPages from "../paginations";
import LoanDetail from "./loanDetail";
import { useNavigate } from "react-router-dom";

function LoanListEmployeePortal({ 
    isAdvance,
    employeeUuid = null
}) {
    const { loanData, getLoan } = loanStoreManagements();
    const [currentPage, setCurrentPage] = useState(1);
    const [filter, setFilter] = useState({
        employeeUuid: "",
        loanNameUuid: "",
        status: "",
        loanNumber: "",
    });
    // const [showDetail, setShowDetail] = useState(false);
    // const [tempUuid, setTempUuid] = useState("");

    const navigate = useNavigate();

    // Build fetch params based on filter
    const buildFetchParams = () => {
        const params = {
            limit: 10,
            page: currentPage,
        };

        if (isAdvance !== null && isAdvance !== undefined) {
            params.isSalaryAdvance = isAdvance === true ? 'true' : 'false';
        }

        if (filter.employeeUuid) {
            params.employeeUuid = filter.employeeUuid;
        }

        if (filter.loanNameUuid) {
            params.loanNameUuid = filter.loanNameUuid;
        }

        if (filter.status) {
            params.status = filter.status;
        }

        if (filter.loanNumber) {
            params.loanNumber = filter.loanNumber;
        }

        return params;
    };

    // Fetch loans on mount and filter change
    useEffect(() => {
        const params = buildFetchParams();
        const access_token = localStorage.getItem("accessToken");
        getLoan(access_token, "loan", params);
    }, [filter, currentPage, isAdvance]);

    // Process loan data
    const processLoanData = (apiData) => {
        if (!apiData) return null;

        const deductionStart = new Date(apiData.deductionStartDate);
        const nextInstalmentDate = new Date(deductionStart);
        nextInstalmentDate.setMonth(nextInstalmentDate.getMonth() + apiData.paidOffInstalment + 1);

        const totalInstalments = Math.ceil(parseFloat(apiData.loanAmount) / parseFloat(apiData.instalmentAmount));
        const closingDate = new Date(deductionStart);
        closingDate.setMonth(closingDate.getMonth() + totalInstalments);

        return {
            uuid: apiData.uuid,
            totalAmount: parseFloat(apiData.loanAmount),
            amountRepaid: parseFloat(apiData.amountRepaid),
            installmentAmount: parseFloat(apiData.instalmentAmount),
            nextInstallmentDate: nextInstalmentDate.toLocaleDateString('en-GB'),
            remainingInstallments: totalInstalments - apiData.paidOffInstalment,
            closingDate: closingDate.toLocaleDateString('en-GB'),
            loanId: apiData.loanNumber,
            loanType: apiData.LoanName?.name || "Employee Loan",
            employeeName: `${apiData.Employee?.firstName || ''} ${apiData.Employee?.middleName || ''} ${apiData.Employee?.lastName || ''}`.trim(),
            employeeId: apiData.Employee?.employeeId,
            paidInstalments: apiData.paidOffInstalment,
            disbursementDate: new Date(apiData.disbursementDate).toLocaleDateString('en-GB'),
            reason: apiData.reason
        };
    };

    // Process array of loans from loanData.list
    const processedLoans = Array.isArray(loanData?.list) ? loanData.list.map(loan => {
        const processed = processLoanData(loan);
        if (!processed) return null;
        const remainingAmount = processed.totalAmount - processed.amountRepaid;
        const completionPercentage = processed.totalAmount > 0 
            ? Math.round((processed.amountRepaid / processed.totalAmount) * 100) 
            : 0;
        
        return {
            ...processed,
            remainingAmount,
            completionPercentage
        };
    }).filter(Boolean) : [];

    const handleView = async (uuid, item, type) => {
        // setTempUuid(uuid);
        // const access_token = localStorage.getItem("accessToken");
        // await getLoanByUuid(access_token, uuid)
        // setShowDetail(true);
        const target = isAdvance ? 'advance-salary' : 'loan';
        navigate(`/employee-portal/${target}/${uuid}`);
    }

    const formatCurrency = (amount) => {
        return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    return (
        <div 
            className={`
                w-full h-full
                flex flex-col items-start justify-start 
                bg-white`}
            >
            {/* {showDetail ? (
                <LoanDetail
                    setShowDetail={setShowDetail}
                    setShowFormLoans={null}
                    data={loanDataByUuid?.[0]}
                    tempUuid={tempUuid}
                    handleView={handleView}
                    setIsUpdate={null}
                    setSelectedLoanData={null}
                    isAdvance={false}
                    loanNameUuid={null}
                    isLoanEmployeePortal={true}
                />
            ) : ( */}
                <>
                    <FilterPage 
                        filterFor={"Loans"} 
                        onlyAll={true} 
                        setFilter={setFilter} 
                        filter={filter} 
                        isAll={true} 
                        isHeader={false}
                        activeSection={isAdvance ? 'advance-salary' : 'loans'}
                    />
                    <div className="w-full px-10 py-2">
                        <div className="w-full h-[700px] border-x border-b border-dashed bg-white relative overflow-y-auto rounded-xl overflow-hidden">
                            <TableReusable
                                dataHeaders={
                                    isAdvance ? 
                                        advanceSalaryEmployeePortalHeaders:
                                        loanEmployeePortalHeaders
                                }
                                dataTable={processedLoans}
                                tableFor="loanEmployeePortal"
                                handleView={handleView}
                                formatFunction={formatCurrency}
                            />
                            <div className="w-full absolute bottom-5 flex items-center justify-end px-10">
                                <PaginationPages
                                    totalPages={loanData?.totalPage}
                                    currentPage={currentPage}
                                    setCurrentPage={setCurrentPage}
                                />
                            </div>
                        </div>
                    </div>
                </>
            {/* )} */}
        </div>
    );
}

export default LoanListEmployeePortal;