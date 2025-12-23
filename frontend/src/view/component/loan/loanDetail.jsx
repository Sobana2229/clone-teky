import { CaretDown, Plus, X, Calendar, Info, ClipboardText, CurrencyCircleDollar, DotsThree, User } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import Modal from "react-modal";
import FormModal from "../formModal";
import TableReusable from "../setting/tableReusable";
import { loanDetailHeaders } from "../../../../data/dummy";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import SimpleModalMessage from "../simpleModalMessage";
import { CustomToast } from "../customToast";
import { toast } from "react-toastify";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import FilterPage from "../filterPage";

function LoanDetail({setShowDetail, setShowFormLoans, data, dataList, tempUuid, handleView, setIsUpdate, setSelectedLoanData, isAdvance, loanNameUuid, isLoanEmployeePortal = false}) {
    const { getLoanByUuid, loanPaymentHistory, getLoan, deleteLoans, revertLoanPayment, loanDataByUuid } = loanStoreManagements();
    const [loanData, setLoanData] = useState({
        loanNumber: "",
        status: "",
        employeeName: "",
        employeeCode: "",
        employeeFirstName: "",
        loanType: "",
        loanAmount: null,
        instalmentAmount: null,
        progressPercentage: null,
        nextInstalmentDate: "",
        disbursementDate: "",
        perquisiteRate: null,
        loanClosingDate: "",
        reason: "",
        amountRepaid: null,
        remainingAmount: null,
        instalmentsRemaining: null,
    });
    const [openMenu, setOpenMenu] = useState(false);
    const [modalPauseLoans, setModalPauseLoans] = useState(false);
    const [showModalConfirm, setShowModalConfirm] = useState(false);
    const [showModalRecordPayment, setShowModalRecordPayment] = useState(false);
    const [showModalConfirmRevertPayment, setShowModalConfirmRevertPayment] = useState(false);
    const [revertPaymentTarget, setRevertPaymentTarget] = useState(null);

    // Filter state for FilterPage
    const [filter, setFilter] = useState({});

    // Employee Portal state
    const [employeePortalLoans, setEmployeePortalLoans] = useState([]);

    // NEW: Employee filter state
    const [selectedEmployeeUuid, setSelectedEmployeeUuid] = useState("");
    const [isEmployeeDropdownOpen, setIsEmployeeDropdownOpen] = useState(false);

    // Pie Chart State
    const [pieChartData, setPieChartData] = useState([]);

    const loanLabel = isAdvance ? "Advance Salary" : "Loan";
    const disbursementLabel = isAdvance ? "Adv. Payment" : "Disbursement";
    const loanLabelPlural = isAdvance ? "Advance Salaries" : "Loans";
    const loanLabelLowercase = isAdvance ? "advance salary" : "loan";

    useEffect(() => {
        const access_token = localStorage.getItem("accessToken");
        if (isLoanEmployeePortal) {
            if (data?.uuid) {
                getLoanByUuid(access_token, data?.uuid, "loan-payment");
            } else {
                const type = isAdvance ? "employee-portal-advance-salary" : "employee-portal-loan";
                getLoanByUuid(access_token, null, type);
            }
        } else {
            getLoanByUuid(access_token, data?.uuid, "loan-payment");
        }
    }, [data?.uuid, isLoanEmployeePortal, isAdvance])

    useEffect(() => {
        if (isLoanEmployeePortal && loanDataByUuid) {
            setEmployeePortalLoans(loanDataByUuid || []);
        }
    }, [loanDataByUuid, isLoanEmployeePortal]);

    useEffect(() => {
        setLoanData({
            loanNumber: data?.loanNumber,
            status: data?.loanAmount - data?.amountRepaid === 0 ? "Close" : "Open",
            employeeName: `${data?.Employee?.firstName} ${data?.Employee?.middleName} ${data?.Employee?.lastName}`,
            employeeFirstName: `${data?.Employee?.firstName}`,
            employeeCode: data?.Employee?.employeeId,
            loanType: data?.LoanName?.name,
            loanAmount: data?.loanAmount,
            instalmentAmount: data?.instalmentAmount,
            progressPercentage: Math.floor((data?.amountRepaid / data?.loanAmount) * 100),
            nextInstalmentDate: dayjs(data?.deductionStartDate).format("DD/MM/YYYY"),
            disbursementDate: dayjs(data?.disbursementDate).format("DD/MM/YYYY"),
            perquisiteRate: data?.perquisiteRate,
            loanClosingDate: dayjs(data?.deductionStartDate)
                .add(data?.paidOffInstalment ?? 0, "month")
                .format("DD/MM/YYYY"),
            reason: data?.reason,
            amountRepaid: data?.amountRepaid,
            remainingAmount: data?.loanAmount - data?.amountRepaid,
            instalmentsRemaining: data?.paidOffInstalment
        })

        setPieChartData([
            { 
                name: 'Amount Repaid', 
                value: Number(data?.amountRepaid || 100), 
                color: isAdvance ? '#38dab8' : '#ffb85c' 
            },
            { 
                name: 'Remaining Amount', 
                value: (data?.loanAmount - data?.amountRepaid) || 200, 
                color: '#9ca3af' }
        ]);
    }, [data])

    const formatCurrency = (amount) => {
        return `$${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    };

    // NEW: Generate unique employee options from dataList
    const getEmployeeOptions = () => {
        if (!Array.isArray(dataList)) return [];
        
        const uniqueEmployees = dataList.reduce((acc, loan) => {
            const employeeKey = loan?.Employee?.employeeUuid || loan?.employeeUuid;
            if (!employeeKey) return acc;
            if (!acc.find(emp => emp.uuid === employeeKey)) {
                acc.push({
                    uuid: employeeKey,
                    name: `${loan?.Employee?.firstName || ""} ${loan?.Employee?.middleName || ""} ${loan?.Employee?.lastName || ""}`.trim(),
                    employeeId: loan?.Employee?.employeeId || "",
                    loanCount: dataList.filter(l => l?.employeeUuid === employeeKey).length
                });
            }
            return acc;
        }, []);
        
        return uniqueEmployees.sort((a, b) => a.name.localeCompare(b.name));
    };

    // NEW: Filter dataList based on selected employee (Admin Portal)
    const getFilteredDataList = () => {
        if (!Array.isArray(dataList)) return [];
        if (!selectedEmployeeUuid || selectedEmployeeUuid === "all") {
            return dataList;
        }
        return dataList.filter(loan => loan?.employeeUuid === selectedEmployeeUuid) || [];
    };

    // NEW: Filter employee portal loans based on loan name and status
    const getFilteredEmployeePortalLoans = () => {
        let filtered = employeePortalLoans || [];
        
        if (filter?.loanNameUuid) {
            filtered = filtered.filter(loan => loan.loanNameUuid === filter.loanNameUuid);
        }
        
        if (filter?.status) {
            filtered = filtered.filter(loan => {
                const isOpen = (loan.loanAmount - loan.amountRepaid) > 0;
                return filter.status === 'open' ? isOpen : !isOpen;
            });
        }
        
        if (filter?.loanNumber) {
            filtered = filtered.filter(loan => 
                loan.loanNumber?.toLowerCase().includes(filter.loanNumber.toLowerCase())
            );
        }
        
        return filtered;
    };

    // NEW: Handle employee selection
    const handleEmployeeSelect = (employeeUuid) => {
        setSelectedEmployeeUuid(employeeUuid);
        setIsEmployeeDropdownOpen(false);
    };

    // NEW: Get selected employee info
    const getSelectedEmployeeInfo = () => {
        if (!selectedEmployeeUuid || selectedEmployeeUuid === "all") {
            return "All Employees";
        }
        const employeeOptions = getEmployeeOptions();
        const selected = employeeOptions.find(emp => emp.uuid === selectedEmployeeUuid);
        return selected ? `${selected.name} (${selected.employeeId})` : "Select an Employee";
    };

    const handleRecordRepayment = () => {
        setShowModalRecordPayment(true);
    };

    const handleShowForm = (type) => {
        if(type === "pause"){
            setModalPauseLoans(true);
        }else if(type === "delete"){
            setShowModalConfirm(true);
        }else{
            setShowFormLoans(true);
            setIsUpdate(true);
        }
    };

    const handleDelete = async () => {
        const access_token = localStorage.getItem("accessToken");
        const response = await deleteLoans(access_token, "loans-detail", data.uuid);
        if (response) {
            const params = {
                limit: 10, 
                page: 1,
                isSalaryAdvance: isAdvance, 
                loanNameUuid
            };
            await getLoan(access_token, "loan", params);
            await getLoan(access_token, "card-loan");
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
            setShowModalConfirm(false);
            setShowDetail(false);
        }
    };

    const setShowModalConfirmRevertPaymentWithCleanup = (nextValue) => {
        setShowModalConfirmRevertPayment(nextValue);
        if (!nextValue) {
            setRevertPaymentTarget(null);
        }
    };

    const handleRevertPayment = async (paymentUuid) => {
        const access_token = localStorage.getItem("accessToken");
        const response = await revertLoanPayment(access_token, paymentUuid);
        if (response) {
            await getLoanByUuid(access_token, data?.uuid, "loan-payment");

            const params = { limit: 10, page: 1, isSalaryAdvance: isAdvance, loanNameUuid };
            await getLoan(access_token, "loan", params);
            toast(<CustomToast message={response} status={"success"} />, {
                autoClose: 3000, closeButton: false, hideProgressBar: true,
                position: "top-center", style: { background: 'transparent', boxShadow: 'none', padding: 0 }
            });
        }
    };

    const handleRevertPaymentWithConfirm = (paymentUuid, isReverted) => {
        setRevertPaymentTarget({ uuid: paymentUuid, isReverted: !!isReverted });
        setShowModalConfirmRevertPayment(true);
    };

    // Handle add loan for FilterPage
    const handleAddLoan = () => {
        setShowFormLoans(true);
        setIsUpdate(false);
    };

    const employeeOptions = getEmployeeOptions();
    const filteredDataList = isLoanEmployeePortal ? getFilteredEmployeePortalLoans() : getFilteredDataList();
    const safeFilteredDataList = Array.isArray(filteredDataList) ? filteredDataList : [];

    return (
        <div className="w-full flex-col h-screen bg-gray-50 flex">
            {!isLoanEmployeePortal ? (
                <div className="w-full bg-white">
                    <FilterPage 
                        filterFor={"loan-detail"} 
                        onlyAll={true} 
                        setFilter={setFilter} 
                        filter={filter} 
                        isAll={true} 
                        isHeader={false}
                        activeSection={isAdvance ? 'advance-salary' : 'loans'}
                        handleAddData={handleRecordRepayment}
                        handleEditLoan={() => handleShowForm('edit')}
                        handlePauseLoan={() => handleShowForm('pause')}
                        handleDeleteLoan={() => handleShowForm('delete')}
                        employeeOptions={employeeOptions}
                        handleEmployeeSelect={handleEmployeeSelect}
                        selectedEmployeeUuid={selectedEmployeeUuid}
                    />
                </div>
            ) : (
                <div className="w-full bg-white pt-14">
                    <FilterPage 
                        filterFor={"loan-employee-portal"} 
                        onlyAll={false} 
                        setFilter={setFilter} 
                        filter={filter} 
                        isAll={false} 
                        isHeader={false}
                        activeSection={isAdvance ? 'advance-salary' : 'loans'}
                    />
                </div>
            )}

            {!isLoanEmployeePortal ? (
                <div className="w-full h-[84%] flex overflow-y-auto custom-scrollbar bg-white px-10 overflow-hidden">
                    <div className="w-[23.5%] flex h-full overflow-hidden space-x-2">
                        {/* Left Sidebar */}
                        <div className="w-full flex flex-col rounded-t-xl overflow-hidden">
                            <div className="w-full h-20 bg-[#1C1C1C] flex items-center justify-start ps-5">
                                <h1 className="text-xl font-normal text-[#ADADAD]">EMPLOYEE LIST</h1>
                            </div>
                            
                            {/* Loan Items - Scrollable - FILTERED */}
                            <div className="overflow-y-auto custom-scrollbar h-[85%]">
                                {safeFilteredDataList.length === 0 ? (
                                    <div className="p-4 text-center text-gray-500 text-sm">
                                        {selectedEmployeeUuid && selectedEmployeeUuid !== "all" 
                                            ? `No ${loanLabelLowercase}s found for selected employee`
                                            : `No ${loanLabelLowercase}s available`
                                        }
                                    </div>
                                ) : (
                                    <>
                                        {safeFilteredDataList.map((el, idx) => {
                                            return (
                                                <button 
                                                    onClick={() => handleView(el?.uuid, loanLabelPlural, loanLabelLowercase)} 
                                                    key={el?.uuid} 
                                                    className={`w-full p-4 border-b border-gray-100 hover:bg-gray-50 text-left ${el?.uuid === tempUuid ? "" : ""}`}
                                                >
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-sm font-medium text-gray-900">
                                                            <span className="capitalize">{el?.Employee?.firstName}</span> {`(${el?.Employee?.employeeId})`}
                                                        </span>
                                                        <span className="text-base font-semibold text-gray-900">
                                                            {formatCurrency(el?.loanAmount)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-xs text-gray-600">
                                                        <div className="flex items-center space-x-2">
                                                            <span>{el?.LoanName?.name}</span>
                                                            <span>|</span>
                                                            <span>{el?.loanNumber}</span>
                                                        </div>
                                                        <div className="flex items-center justify-center bg-[#0066FE1A] rounded-full">
                                                            <span className="text-blue-td-500 px-2 py-1 rounded text-xs font-medium">
                                                                {el?.loanAmount - el?.amountRepaid === 0 ? "Close" : "Open"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Main Content - Same as before */}
                    <div className="w-full flex flex-col min-h-0 flex-1">
                        <div className="flex-1 overflow-y-auto  custom-scrollbar px-5 pb-5 space-y-10">
                            <div className="w-full grid grid-cols-4 auto-rows-[170px] gap-3">
                                {/* ini span 2 row */}
                                <div className="bg-[#8FEFD0] rounded-2xl row-span-2 flex items-center justify-center flex-col space-y-10">
                                    <div className="w-36 h-36 rounded-full bg-[#D9FBEA] text-[#14C9A3] flex items-center justify-center text-8xl font-medium">
                                        {loanData?.employeeName?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex flex-col items-center justify-center space-y-2">
                                        <h1 className="text-2xl font-medium capitalize">{loanData?.employeeFirstName}</h1>
                                        <p className="text-xl font-light text-[#374151]">{data?.LoanName?.name}</p>
                                    </div>
                                </div>

                                <div className="bg-white border flex p-5 items-center justify-center flex-col rounded-tl-2xl">
                                    <ul className="space-y-2">
                                        <li>
                                            <h2 className="text-[#1C1C1C80] font-medium text-base text-left">{loanLabel} Amount</h2>
                                        </li>
                                        <li>
                                            <h2 className="font-normal text-4xl text-left w-full">
                                                {new Intl.NumberFormat("en-US", {
                                                    style: "currency",
                                                    currency: "USD",
                                                }).format(data?.loanAmount ?? 0)}
                                            </h2>
                                        </li>
                                    </ul>
                                </div>
                                <div className="bg-white border flex p-5 items-center justify-center flex-col">
                                    <ul className="space-y-2">
                                        <li>
                                            <h2 className="text-[#1C1C1C80] font-medium text-base text-left">Remaining Amount</h2>
                                        </li>
                                        <li>
                                            <h2 className="font-normal text-4xl text-left text-red-td-500">
                                                {new Intl.NumberFormat("en-US", {
                                                    style: "currency",
                                                    currency: "USD",
                                                }).format((data?.loanAmount ?? 0) - (data?.amountRepaid ?? 0))}
                                            </h2>
                                        </li>
                                    </ul>
                                </div>
                                <div className="bg-white border flex p-5 items-center justify-center flex-col rounded-tr-2xl">
                                    <ul className="space-y-2">
                                        <li>
                                            <div className="w-full flex items-center justify-start space-x-2">
                                                <h2 className="text-[#1C1C1C80] font-medium text-base text-left">Instalment(s) Remaining</h2>
                                                {/* <Info className="mt-1" size={20} /> */}
                                            </div>
                                        </li>
                                        <li>
                                            <h2 className="font-normal text-4xl text-left w-full">
                                                {loanPaymentHistory?.paymentSchedule 
                                                    ? loanPaymentHistory.paymentSchedule.filter(el => el?.status === "paid").length 
                                                    : 0
                                                } 
                                                <span className="text-lg ps-2">
                                                    / {data?.paidOffInstalment + (
                                                        loanPaymentHistory?.paymentSchedule 
                                                        ? loanPaymentHistory.paymentSchedule.filter(el => el?.status === "paid").length 
                                                        : 0
                                                    )}
                                                </span> 
                                            </h2>
                                        </li>
                                    </ul>
                                </div>
                                <div className="bg-white border flex p-5 items-center justify-center flex-col rounded-bl-2xl">
                                    <ul className="space-y-2">
                                        <li>
                                            <h2 className="text-[#1C1C1C80] font-medium text-base text-left">Instalment Amount</h2>
                                        </li>
                                        <li>
                                            <h2 className="font-normal text-4xl text-left w-full">
                                                {new Intl.NumberFormat("en-US", {
                                                    style: "currency",
                                                    currency: "USD",
                                                }).format(data?.instalmentAmount ?? 0)}
                                            </h2>
                                        </li>
                                    </ul>
                                </div>

                                {/* ini span 2 kolom */}
                                <div className="bg-white border col-span-2 flex p-5 flex-col rounded-br-2xl relative overflow-hidden">
                                    <div className="flex-1 items-end justify-start flex px-10">
                                        <ul className="space-y-2">
                                            <li>
                                                <h2 className="text-[#1C1C1C80] font-medium text-base text-left">Amount Prepaid</h2>
                                            </li>
                                            <li>
                                                <h2 className="font-normal text-4xl text-left text-green-td-400">
                                                    {new Intl.NumberFormat("en-US", {
                                                        style: "currency",
                                                        currency: "USD",
                                                    }).format(data?.amountRepaid ?? 0)}
                                                </h2>
                                            </li>
                                            <li>
                                                <p className="text-[#1C1C1C80] font-medium text-base text-left">
                                                    Next Instalment Date: <span className="text-black">{loanData?.nextInstalmentDate}</span>
                                                </p>
                                            </li>
                                        </ul>
                                    </div>
                                    
                                    <div className="flex items-center justify-center absolute right-0 -bottom-7">
                                        {/* Semicircle Progress Diagram */}
                                        <div className="relative">
                                            <svg
                                                width="250"
                                                height="180"
                                                viewBox="0 0 250 180"
                                                className="transform"
                                            >
                                                {/* Background semicircle */}
                                                <path
                                                    d="M 25 150 A 100 100 0 0 1 225 150"
                                                    fill="none"
                                                    stroke="#F6FFFB"
                                                    strokeWidth="20"
                                                    strokeLinecap="round"
                                                />
                                                
                                                {/* Progress semicircle */}
                                                <path
                                                    d="M 25 150 A 100 100 0 0 1 225 150"
                                                    fill="none"
                                                    stroke="#0FA38B"
                                                    strokeWidth="20"
                                                    strokeLinecap="round"
                                                    strokeDasharray={`${Math.PI * 100}`}
                                                    strokeDashoffset={`${Math.PI * 100 * (1 - (
                                                        ((data?.amountRepaid || 0) / (data?.loanAmount || 1)) || 0
                                                    ))}`}
                                                    className="transition-all duration-1000 ease-out"
                                                />
                                            </svg>
                                            
                                            {/* Percentage text in center */}
                                            <div className="absolute inset-6 flex items-end justify-center pb-4">
                                                <span className="text-4xl font-bold text-[#1C1C1C33]">
                                                    {Math.round(((data?.amountRepaid || 0) / (data?.loanAmount || 1)) * 100)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="w-full flex flex-col items-start justify-start space-y-5">
                                <div className="flex items-center justify-start space-x-2">
                                    <h1 className="text-xl font-normal text-[#1C1C1C99]">{loanLabel} Repayment Summary</h1>
                                    <Info size={18} className="text-[#1C1C1C99] mt-1" />
                                </div>
                                {/* table history */}
                                <div className="w-full h-[340px] rounded-t-xl overflow-hidden">
                                    <TableReusable 
                                        dataHeaders={loanDetailHeaders} 
                                        tableFor="loanDetails" 
                                        dataTable={loanPaymentHistory?.paymentSchedule ? loanPaymentHistory?.paymentSchedule : []}
                                        handleRevertPayment={handleRevertPaymentWithConfirm}
                                    />
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            ) : (
                <div className="w-full flex-1 flex overflow-y-auto custom-scrollbar bg-white px-5 pb-5 ">
                    <div className="w-full flex h-full bg-white overflow-hidden space-x-2">
                        {/* Left Sidebar */}
                        <div className="w-[23.5%] flex flex-col rounded-t-xl overflow-hidden">
                            <div className="w-full h-20 bg-[#1C1C1C] flex items-center justify-start ps-5">
                                <h1 className="text-xl font-normal text-[#ADADAD]">LOAN LIST</h1>
                            </div>
                            
                            {/* Loan Items - Scrollable - FILTERED */}
                            <div className="overflow-y-auto custom-scrollbar h-[85%]">
                                {safeFilteredDataList.length === 0 ? (
                                    <div className="p-4 text-center text-gray-500 text-sm">
                                        {selectedEmployeeUuid && selectedEmployeeUuid !== "all" 
                                            ? `No ${loanLabelLowercase}s found for selected employee`
                                            : `No ${loanLabelLowercase}s available`
                                        }
                                    </div>
                                ) : (
                                    <>
                                        {safeFilteredDataList.map((el, idx) => {
                                            return(
                                                <button 
                                                    onClick={() => handleView(el?.uuid, loanLabelPlural, loanLabelLowercase)} 
                                                    key={el?.uuid} 
                                                    className={`w-full p-4 border-b border-gray-100 hover:bg-gray-50 text-left ${el?.uuid === tempUuid ? "" : ""}`}
                                                >
                                                    <div className="flex items-center justify-between mb-2">
                                                        <span className="text-sm font-medium text-gray-900">
                                                            <span className="capitalize">{el?.Employee?.firstName}</span> {`(${el?.Employee?.employeeId})`}
                                                        </span>
                                                        <span className="text-base font-semibold text-gray-900">
                                                            {formatCurrency(el?.loanAmount)}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-xs text-gray-600">
                                                        <div className="flex items-center space-x-2">
                                                            <span>{el?.LoanName?.name}</span>
                                                            <span>|</span>
                                                            <span>{el?.loanNumber}</span>
                                                        </div>
                                                        <div className="flex items-center justify-center bg-[#0066FE1A] rounded-full">
                                                            <span className="text-blue-td-500 px-2 py-1 rounded text-xs font-medium">
                                                                {el?.loanAmount - el?.amountRepaid === 0 ? "Close" : "Open"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </>
                                )}
                            </div>
                        </div>
                        {/* Main Content - Same as before */}
                        <div className="w-full flex flex-col min-h-0 flex-1">
                            <div className="flex-1 overflow-y-auto custom-scrollbar px-5 pb-5 space-y-10">
                                <div className="w-full grid grid-cols-4 auto-rows-[170px] gap-3">
                                    {/* ini span 2 row */}
                                    <div className="bg-[#FFE2B8] rounded-2xl row-span-2 flex items-center justify-center flex-col space-y-10">
                                        <div className="w-36 h-36 rounded-full bg-[#FFF3E0] text-[#FF8800] flex items-center justify-center text-8xl font-medium">
                                            {loanData?.employeeName?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex flex-col items-center justify-center space-y-2">
                                            <h1 className="text-2xl font-medium capitalize">{loanData?.employeeFirstName}</h1>
                                            <p className="text-xl font-light text-[#374151]">{data?.LoanName?.name}</p>
                                        </div>
                                    </div>

                                    <div className="bg-white border flex p-5 items-center justify-center flex-col rounded-tl-2xl">
                                        <ul className="space-y-2">
                                            <li>
                                                <h2 className="text-[#1C1C1C80] font-medium text-base text-left">{loanLabel} Amount</h2>
                                            </li>
                                            <li>
                                                <h2 className="font-normal text-4xl text-left w-full">
                                                    {new Intl.NumberFormat("en-US", {
                                                        style: "currency",
                                                        currency: "USD",
                                                    }).format(data?.loanAmount ?? 0)}
                                                </h2>
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="bg-white border flex p-5 items-center justify-center flex-col">
                                        <ul className="space-y-2">
                                            <li>
                                                <h2 className="text-[#1C1C1C80] font-medium text-base text-left">Remaining Amount</h2>
                                            </li>
                                            <li>
                                                <h2 className="font-normal text-4xl text-left text-red-td-500">
                                                    {new Intl.NumberFormat("en-US", {
                                                        style: "currency",
                                                        currency: "USD",
                                                    }).format((data?.loanAmount ?? 0) - (data?.amountRepaid ?? 0))}
                                                </h2>
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="bg-white border flex p-5 items-center justify-center flex-col rounded-tr-2xl">
                                        <ul className="space-y-2">
                                            <li>
                                                <div className="w-full flex items-center justify-start space-x-2">
                                                    <h2 className="text-[#1C1C1C80] font-medium text-base text-left">Instalment(s) Remaining</h2>
                                                    {/* <Info className="mt-1" size={20} /> */}
                                                </div>
                                            </li>
                                            <li>
                                                <h2 className="font-normal text-4xl text-left w-full">
                                                    {loanPaymentHistory?.paymentSchedule 
                                                        ? loanPaymentHistory.paymentSchedule.filter(el => el?.status === "paid").length 
                                                        : 0
                                                    } 
                                                    <span className="text-lg ps-2">
                                                        / {data?.paidOffInstalment + (
                                                            loanPaymentHistory?.paymentSchedule 
                                                            ? loanPaymentHistory.paymentSchedule.filter(el => el?.status === "paid").length 
                                                            : 0
                                                        )}
                                                    </span> 
                                                </h2>
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="bg-white border flex p-5 items-center justify-center flex-col rounded-bl-2xl">
                                        <ul className="space-y-2">
                                            <li>
                                                <h2 className="text-[#1C1C1C80] font-medium text-base text-left">Instalment Amount</h2>
                                            </li>
                                            <li>
                                                <h2 className="font-normal text-4xl text-left w-full">
                                                    {new Intl.NumberFormat("en-US", {
                                                        style: "currency",
                                                        currency: "USD",
                                                    }).format(data?.instalmentAmount ?? 0)}
                                                </h2>
                                            </li>
                                        </ul>
                                    </div>

                                    {/* ini span 2 kolom */}
                                    <div className="bg-white border col-span-2 flex p-5 flex-col rounded-br-2xl relative overflow-hidden">
                                        <div className="flex-1 items-end justify-start flex px-10">
                                            <ul className="space-y-2">
                                                <li>
                                                    <h2 className="text-[#1C1C1C80] font-medium text-base text-left">Amount Prepaid</h2>
                                                </li>
                                                <li>
                                                    <h2 className="font-normal text-4xl text-left text-green-td-400">
                                                        {new Intl.NumberFormat("en-US", {
                                                            style: "currency",
                                                            currency: "USD",
                                                        }).format(data?.amountRepaid ?? 0)}
                                                    </h2>
                                                </li>
                                                <li>
                                                    <p className="text-[#1C1C1C80] font-medium text-base text-left">
                                                        Next Instalment Date: <span className="text-black">{loanData?.nextInstalmentDate}</span>
                                                    </p>
                                                </li>
                                            </ul>
                                        </div>
                                        
                                        <div className="flex items-center justify-center absolute right-0 -bottom-7">
                                            {/* Semicircle Progress Diagram */}
                                            <div className="relative">
                                                <svg
                                                    width="250"
                                                    height="180"
                                                    viewBox="0 0 250 180"
                                                    className="transform"
                                                >
                                                    {/* Background semicircle */}
                                                    <path
                                                        d="M 25 150 A 100 100 0 0 1 225 150"
                                                        fill="none"
                                                        stroke="#F6FFFB"
                                                        strokeWidth="20"
                                                        strokeLinecap="round"
                                                    />
                                                    
                                                    {/* Progress semicircle */}
                                                    <path
                                                        d="M 25 150 A 100 100 0 0 1 225 150"
                                                        fill="none"
                                                        stroke="#0FA38B"
                                                        strokeWidth="20"
                                                        strokeLinecap="round"
                                                        strokeDasharray={`${Math.PI * 100}`}
                                                        strokeDashoffset={`${Math.PI * 100 * (1 - (
                                                            ((data?.amountRepaid || 0) / (data?.loanAmount || 1)) || 0
                                                        ))}`}
                                                        className="transition-all duration-1000 ease-out"
                                                    />
                                                </svg>
                                                
                                                {/* Percentage text in center */}
                                                <div className="absolute inset-6 flex items-end justify-center pb-4">
                                                    <span className="text-4xl font-bold text-[#1C1C1C33]">
                                                        {Math.round(((data?.amountRepaid || 0) / (data?.loanAmount || 1)) * 100)}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="w-full flex flex-col items-start justify-start space-y-5">
                                    <div className="flex items-center justify-start space-x-2">
                                        <h1 className="text-xl font-normal text-[#1C1C1C99]">
                                            {loanLabel} Repayment Summary
                                        </h1>
                                        <Info size={18} className="text-[#1C1C1C99] mt-1" />
                                    </div>

                                    {/* table history */}
                                    <div className="w-full h-[340px] rounded-t-xl overflow-hidden">
                                        <TableReusable
                                            dataHeaders={loanDetailHeaders}
                                            tableFor="loanDetails"
                                            dataTable={loanPaymentHistory?.paymentSchedule ? loanPaymentHistory?.paymentSchedule : []}
                                            handleRevertPayment={handleRevertPaymentWithConfirm}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Modal
                isOpen={showModalRecordPayment}
                contentLabel="Full Screen Modal"
                ariaHideApp={false}
                style={{
                    overlay: {
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    zIndex: 1000,
                    },
                    content: {
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    border: "none",
                    backgroundColor: "transparent",
                    padding: 0,
                    margin: 0,
                    overflow: "hidden",
                    },
                }}>
                <FormModal
                    setShowModal={setShowModalRecordPayment} 
                    formFor="recordPaymentLoan"
                    titleForm="Record Repayment"
                    data={data}
                />
            </Modal>

            <Modal
                isOpen={modalPauseLoans}
                contentLabel="Full Screen Modal"
                ariaHideApp={false}
                style={{
                    overlay: {
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    zIndex: 1000,
                    },
                    content: {
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    border: "none",
                    backgroundColor: "transparent",
                    padding: 0,
                    margin: 0,
                    overflow: "hidden",
                    },
                }}>
                <FormModal
                    setShowModal={setModalPauseLoans} 
                    formFor="pauseLoans"
                    titleForm="pauseLoans"
                    data={tempUuid}
                />
            </Modal>

            <Modal
                isOpen={showModalConfirm}
                contentLabel="Full Screen Modal"
                ariaHideApp={false}
                style={{
                overlay: {
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    zIndex: 1000,
                },
                content: {
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    border: "none",
                    backgroundColor: "transparent",
                    padding: 0,
                    margin: 0,
                    overflow: "hidden",
                },
            }}>
            <SimpleModalMessage
                setShowModal={setShowModalConfirm} 
                showModal={showModalConfirm}
                message={`Are you sure you want to delete ${data?.LoanName?.name} ${loanLabelLowercase} for ${loanData?.employeeName}?`}
                isDelete={true}
                modalFor={"loan"}
                handleConfirm={handleDelete}
                title={`Delete ${data?.LoanName?.name}`}
            />
            </Modal>

            <Modal
                isOpen={showModalConfirmRevertPayment}
                contentLabel="Full Screen Modal"
                ariaHideApp={false}
                style={{
                overlay: {
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    zIndex: 1000,
                },
                content: {
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    border: "none",
                    backgroundColor: "transparent",
                    padding: 0,
                    margin: 0,
                    overflow: "hidden",
                },
            }}>
            <SimpleModalMessage
                setShowModal={setShowModalConfirmRevertPaymentWithCleanup}
                showModal={showModalConfirmRevertPayment}
                title={revertPaymentTarget?.isReverted ? "Re-activate Payment" : "Revert Payment"}
                message={
                    revertPaymentTarget?.isReverted
                    ? "Are you sure you want to re-activate this repayment?"
                    : "Are you sure you want to revert this repayment?"
                }
                description={
                    revertPaymentTarget?.isReverted
                    ? "The repayment entry will be restored and the loan balance will be updated accordingly."
                    : "The repayment entry will be removed and the loan balance will be updated accordingly."
                }
                confirmText={revertPaymentTarget?.isReverted ? "Re-activate" : "Revert"}
                cancelText="Cancel"
                variant="actionConfirm"
                handleConfirm={() => {
                    if (!revertPaymentTarget?.uuid) return null;
                    return handleRevertPayment(revertPaymentTarget.uuid);
                }}
            />
            </Modal>
        </div>
    );
}

export default LoanDetail;