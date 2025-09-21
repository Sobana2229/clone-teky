import { CaretDown, Plus, X, Calendar, Info, ClipboardText, CurrencyCircleDollar, DotsThree, User } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import Modal from "react-modal";
import FormModal from "../formModal";

function LoanDetail({setShowDetail, setShowFormLoans, data, dataList, tempUuid, handleView}) {
    const [loanData, setLoanData] = useState({
        loanNumber: "",
        status: "",
        employeeName: "",
        employeeCode: "",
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
        instalmentsRemaining: null
    });
    const [openMenu, setOpenMenu] = useState(false);
    const [modalPauseLoans, setModalPauseLoans] = useState(false);

    useEffect(() => {
        setLoanData({
            loanNumber: data?.loanNumber,
            status: data?.loanAmount - data?.amountRepaid === 0 ? "Close" : "Open",
            employeeName: `${data?.Employee?.firstName} ${data?.Employee?.middleName} ${data?.Employee?.lastName}`,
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
    }, [data])

    const formatCurrency = (amount) => {
        return `$${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    };

    const handleRecordRepayment = () => {
        console.log("Record repayment clicked");
    };

    const handlePauseLoan = () => {
        setModalPauseLoans(true);
    };

    return (
        <div className="w-full h-screen bg-gray-50 flex">
            {/* Left Sidebar */}
            <div className="w-80 bg-white border-r border-gray-200">
                <div className="p-4 border-b border-gray-200 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <h2 className="text-sm font-medium text-gray-700">All Loans</h2>
                        <CaretDown size={16} className="text-gray-500" />
                    </div>
                    <button onClick={setShowFormLoans} className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center hover:bg-blue-600">
                        <Plus size={16} className="text-white" />
                    </button>
                </div>
                
                {/* Employee Filter */}
                <div className="p-3 border-b border-gray-200">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <User />
                        <span>Select an Employee</span>
                        <CaretDown size={12} className="text-gray-400" />
                    </div>
                </div>
                
                {/* Loan Item */}
                {dataList?.map((el, idx) => {
                    return(
                        <button onClick={() => handleView(el?.uuid, "Loans", "loan")} key={el?.uuid} className={`w-full p-4 ${el?.uuid === tempUuid ? "bg-blue-50 border-l-4 border-blue-500" : ""}`}>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-gray-900">
                                    {`${el?.Employee?.firstName} ${el?.Employee?.middleName} ${el?.Employee?.lastName}`} ({el?.Employee?.employeeId})
                                </span>
                                <span className="text-sm font-semibold text-gray-900">
                                    {formatCurrency(el?.loanAmount)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-gray-600">
                                <div className="flex items-center space-x-2">
                                    <span>{el?.LoanName?.name}</span>
                                    <span>|</span>
                                    <span>{el?.loanNumber}</span>
                                </div>
                                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">
                                    {el?.loanAmount - el?.amountRepaid === 0 ? "Close" : "Open"}
                                </span>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col bg-white">
                {/* Header */}
                <div className="p-4 border-b border-gray-200 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <h1 className="text-lg font-medium text-gray-900">{loanData.loanNumber}</h1>
                        <span className="bg-blue-500 text-white px-2 py-1 rounded text-xs font-medium">
                            {loanData.status}
                        </span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <button 
                            onClick={handleRecordRepayment}
                            className="bg-blue-500 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-600"
                        >
                            Record Repayment
                        </button>
                        <div className="relative">
                            <button onClick={() => setOpenMenu(!openMenu)} className="p-2 border hover:bg-gray-100 rounded">
                                <DotsThree size={20} className="text-gray-500" />
                            </button>
                            {openMenu && (
                                <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                                    <button
                                        onClick={() => {
                                            handlePauseLoan();
                                            setOpenMenu(false);
                                        }}
                                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                    >
                                        Edit
                                    </button>
                                </div>
                            )}
                        </div>
                        <button onClick={()=> setShowDetail(false)} className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center">
                            <X size={16} className="text-black" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Loan Header */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <CurrencyCircleDollar size={24} className="text-blue-600" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-semibold text-gray-900 capitalize">{loanData.loanType}</h2>
                                    <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(loanData.loanAmount)}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-8 text-sm">
                                <div>
                                    <p className="text-gray-500 mb-1">Availed by</p>
                                    <div className="flex items-center space-x-2">
                                        <div className="w-5 h-5 bg-red-500 rounded text-white text-xs flex items-center justify-center font-bold">
                                            U
                                        </div>
                                        <span className="text-blue-600 font-medium">{loanData.employeeName}</span>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">Instalment Amount</p>
                                    <p className="font-semibold text-gray-900">{formatCurrency(loanData.instalmentAmount)}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">Status</p>
                                    <p className="text-green-600 font-semibold">{loanData.progressPercentage}%</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2 text-sm text-gray-600 mt-4">
                            <Calendar size={16} className="text-gray-400" />
                            <span>Next Instalment Date: <strong>{loanData.nextInstalmentDate}</strong></span>
                        </div>
                    </div>

                    {/* Other Details */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h3 className="flex items-center space-x-2 text-lg font-medium text-gray-900 mb-6">
                            <Info size={20} className="text-gray-400" />
                            <span>Other Details</span>
                        </h3>
                        
                        <div className="grid grid-cols-3 gap-8 text-sm mb-6">
                            <div>
                                <p className="text-gray-500 mb-1">Disbursement Date</p>
                                <p className="font-medium text-gray-900">{loanData.disbursementDate}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 mb-1">Perquisite Rate</p>
                                <p className="font-medium text-gray-900">{loanData.perquisiteRate}%</p>
                            </div>
                            <div>
                                <p className="text-gray-500 mb-1">Loan closing Date</p>
                                <p className="font-medium text-gray-900">{loanData.loanClosingDate}</p>
                            </div>
                        </div>
                        
                        <div>
                            <p className="text-gray-500 mb-1">Reason</p>
                            <p className="font-medium text-gray-900">{loanData.reason}</p>
                        </div>
                    </div>

                    {/* Loan Repayment Summary */}
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h3 className="flex items-center space-x-2 text-lg font-medium text-gray-900 mb-6">
                            <ClipboardText size={20} className="text-gray-400" />
                            <span>Loan Repayment Summary</span>
                        </h3>
                        
                        <div className="grid grid-cols-3 gap-8 text-sm mb-8">
                            <div>
                                <p className="text-gray-500 mb-2">Amount Repaid</p>
                                <p className="text-green-600 font-bold text-xl">{formatCurrency(loanData.amountRepaid)}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 mb-2">Remaining Amount</p>
                                <p className="text-red-600 font-bold text-xl">{formatCurrency(loanData.remainingAmount)}</p>
                            </div>
                            <div>
                                <p className="text-gray-500 mb-2">Instalment(s) Remaining</p>
                                <p className="font-bold text-gray-900 text-xl">{loanData.instalmentsRemaining}</p>
                            </div>
                        </div>

                        {/* Repayment Table */}
                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                            <div className="bg-gray-50 px-6 py-4">
                                <div className="grid grid-cols-4 gap-4">
                                    <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                                        INSTALMENT DATE
                                    </div>
                                    <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                                        EMI
                                    </div>
                                    <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                                        TOTAL AMOUNT REPAID
                                    </div>
                                    <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                                        REMAINING AMOUNT
                                    </div>
                                </div>
                            </div>
                            <div className="px-6 py-12 text-center">
                                <p className="text-gray-500 text-sm">
                                    The employee is yet to pay the first instalment through Zoho Payroll.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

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
            </div>
        </div>
    );
}

export default LoanDetail;