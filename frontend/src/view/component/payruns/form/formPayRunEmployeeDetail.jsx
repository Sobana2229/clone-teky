import { Pencil, TrashIcon } from "@phosphor-icons/react";
import { payrunEarningOptions, salaryComponentMonthlyMap } from "../../../../../data/dummy";
import { useState } from "react";
import payrunStoreManagements from "../../../../store/tdPayroll/payrun";
import { toast } from "react-toastify";
import { useEffect } from "react";

function FormPayRunEmployeeDetail({handleView, data, setEarnings, earnings, status}) {
    const { createDetailEmployeePayrun } = payrunStoreManagements();
    const monthlyFields =  data ? Object.keys(data).filter(key => key.endsWith('Monthly')) : [];

    useEffect(() => {
        if (data) {
            const existingEarnings = [];
            if (data.bonus && parseFloat(data.bonus) > 0) {
                existingEarnings.push({
                    type: "bonus",
                    amount: data.bonus.toString()
                });
            }
            if (data.commission && parseFloat(data.commission) > 0) {
                existingEarnings.push({
                    type: "commission", 
                    amount: data.commission.toString()
                });
            }
            if (data.leaveEncashment && parseFloat(data.leaveEncashment) > 0) {
                existingEarnings.push({
                    type: "leaveEncashment",
                    amount: data.leaveEncashment.toString()  
                });
            }
            
            setEarnings(existingEarnings);
        } else {
            setEarnings([]);
        }
    }, [data]);

    const handleAddRow = () => {
        if (earnings.length < 3) {
            setEarnings(prev => [...prev, { type: "", amount: "" }]);
        }
    };

    const handleChange = (idx, field, value) => {
        setEarnings(prev =>
            prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
        );
    };

    const handleRemoveRow = (idx) => {
        setEarnings(prev => prev.filter((_, i) => i !== idx));
    };

    const getAvailableOptions = (currentIdx) => {
        const selectedTypes = earnings
            .map((row, idx) => idx !== currentIdx ? row.type : null)
            .filter(type => type && type !== "");
        return payrunEarningOptions.filter(option => !selectedTypes.includes(option.value));
    };

    const handleSubmit = async () => {
        const formData = {
            data,
            earnings,
        }
        const access_token = localStorage.getItem("accessToken");
        const response = await createDetailEmployeePayrun(formData, access_token, data?.Employee?.uuid);
        if(response){
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
            handleView();
        }
    };
    return (
        <div className="h-full flex flex-col overflow-hidden">
            {/* Header with Close Button */}
            <div className="w-full flex justify-between items-center relative p-6 pe-10 bg-blue-50">
                {/* Employee Info */}
                <div className="flex flex-col items-start justify-start space-y-1">
                    <h3 className="text-lg font-medium text-blue-600">{data?.Employee?.firstName} {data?.Employee?.middleName} {data?.Employee?.lastName}</h3>
                    <p className="text-sm text-gray-600">Emp. ID: {data?.Employee?.uuid}</p>
                </div>
                <div className="flex flex-col items-end justify-center space-y-1">
                    <span className="text-sm text-gray-600">Net Pay</span>
                    <span className="text-2xl font-normal">${data?.payrollCalculation?.netPay?.toLocaleString("en-US")}</span>
                </div>
                <button onClick={handleView} className="absolute top-3 right-3 font-bold text-gray-400 hover:text-gray-600">X</button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto space-y-5 py-6">
                {/* Payable Days */}
                <div className="w-full h-fit px-6">
                    <div className="space-y-5">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Payable Days</span>
                            <span className="font-medium">{data?.payrollCalculation?.paidDays}</span>
                        </div>
                        {/* Add LOP Button */}
                        {status === "draft" && (
                            <button className="text-blue-500 text-sm mb-6 flex items-center gap-1">
                                <span>+</span>
                                <span>Add LOP</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Earnings Section */}
                <div className="w-full h-fit px-6 space-y-2">
                    <div className="flex justify-between items-center border-y py-2">
                        <h4 className="text-green-600 font-medium">(+) EARNINGS</h4>
                        <span className="text-sm text-gray-500">AMOUNT</span>
                    </div>
                    
                    <div className="space-y-3">
                        {/* map disini */}
                        {monthlyFields?.map((el, idx) => {
                            if (!salaryComponentMonthlyMap[el]) return null;
                            return (
                                <div key={idx} className="flex justify-between">
                                    <span className="text-sm">{salaryComponentMonthlyMap[el]}</span>
                                    <span className="font-medium">
                                        ${Number(data[el] || 0).toLocaleString("en-US")}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {/* baris input dinamis */}
                   {earnings.map((row, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2">
                            <select
                                className="border px-2 py-1 rounded"
                                value={row.type}
                                disabled={status !== "draft"}
                                onChange={e => handleChange(idx, "type", e.target.value)}
                            >
                                <option value="">select</option>
                                {getAvailableOptions(idx).map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            {row.type && (
                                <div className="flex items-center justify-center space-x-2">
                                    <div className="flex items-center justify-center space-x-1">
                                        <p>$</p>
                                        <input
                                            type="number"
                                            className="border px-2 py-1 rounded w-28 text-right"
                                            placeholder="Amount"
                                            value={row.amount}
                                            disabled={status !== "draft"}
                                            onChange={e => handleChange(idx, "amount", e.target.value)}
                                            min="0"
                                        />
                                    </div>
                                    
                                    {status === "draft" && (
                                        <button 
                                            onClick={() => handleRemoveRow(idx)}
                                            className="text-red-500 hover:text-red-700 px-2 py-1 border border-red-300 rounded"
                                        >
                                            <TrashIcon />
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}

                    {status === "draft" && (
                        <button
                            onClick={handleAddRow}
                            disabled={earnings.length === 3}
                            className={`text-blue-500 text-sm mt-3 flex items-center gap-1
                                        ${earnings.length === 3 && "hidden"}`}
                        >
                            <span>+</span>
                            <span>Add Earning</span>
                        </button>
                    )}

                    {/* Reimbursement - POSITIVE (GREEN) */}
                    <div className="w-full h-fit space-y-2 mt-4">
                        <div className="flex justify-between items-center border-y py-2">
                            <h4 className="text-green-600 font-medium">(+) REIMBURSEMENTS</h4>
                            <span className="text-sm text-gray-500">AMOUNT</span>
                        </div>
                        
                        <div className="space-y-2">
                            {data?.reimbursementDetails && data.reimbursementDetails.length > 0 ? (
                                data.reimbursementDetails.map((reimbursement, index) => (
                                    <div key={reimbursement.reimbursementUuid || index} className="space-y-1">
                                        <div className="flex justify-between">
                                            <span className="text-sm">
                                                {reimbursement.claimNumber} - Approved Reimbursement
                                            </span>
                                            <span className="font-medium text-green-600">
                                                +${reimbursement.approvedAmount.toLocaleString("en-US")}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-xs text-gray-500 ml-4">
                                                Claim Date: {new Date(reimbursement.claimDate).toLocaleDateString("en-US")} 
                                                ({reimbursement.billsCount} bill{reimbursement.billsCount !== 1 ? 's' : ''})
                                            </span>
                                        </div>
                                        
                                        {/* Optional: Show bill details if needed */}
                                        {reimbursement.bills && reimbursement.bills.length > 0 && (
                                            <div className="ml-6 space-y-1 border-l-2 border-gray-200 pl-2">
                                                {reimbursement.bills.map((bill, billIndex) => (
                                                    <div key={bill.billUuid || billIndex} className="text-xs text-gray-400">
                                                        <div className="flex justify-between">
                                                            <span>
                                                                Bill #{bill.billNo} - {bill.componentData?.nameIn || 'Component'}
                                                            </span>
                                                            <span>${bill.billAmount.toLocaleString("en-US")}</span>
                                                        </div>
                                                        {bill.remarks && (
                                                            <div className="text-xs text-gray-400 ml-2">
                                                                {bill.remarks}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="text-sm text-gray-500">No approved reimbursements this month</div>
                            )}
                            
                            {/* Total section */}
                            {data?.reimbursementDetails && data.reimbursementDetails.length > 1 && (
                                <div className="border-t pt-2 mt-2">
                                    <div className="flex justify-between">
                                        <span className="text-sm font-medium">Total Reimbursements</span>
                                        <span className="font-bold text-green-600">
                                            +${data.totalReimbursementAmount.toLocaleString("en-US")}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Deductions Section */}
                <div className="w-full h-fit px-6 space-y-2">
                    <div className="flex justify-between items-center border-y py-2">
                        <h4 className="text-red-600 font-medium">(-) DEDUCTIONS</h4>
                        <span className="text-sm text-gray-500">AMOUNT</span>
                    </div>
                    
                    {/* Benefits Subsection */}
                    <div className="space-y-3">
                        <h5 className="font-medium text-gray-800">Benefits</h5>
                        
                        <div className="space-y-2 ml-4">
                            <div className="space-y-1">
                                <div className="flex justify-between">
                                    <span className="text-sm">SPK - Employee Contribution</span>
                                    <span className="font-medium">${data?.benefitDetails?.totalEmployeeMonthly?.toLocaleString("en-US")}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-xs text-gray-500 ml-4">Employee's contribution to Employee Provident Fund</span>
                                </div>
                            </div>
                            
                            <div className="space-y-1">
                                <div className="flex justify-between">
                                    <span className="text-sm">SPK - Employer Contribution</span>
                                    <span className="font-medium">${data?.benefitDetails?.totalEmployerMonthly?.toLocaleString("en-US")}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-xs text-gray-500 ml-4">Employer's contribution to Employee Provident Fund</span>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between">
                                    <span className="text-sm">SPK Admin Charges</span>
                                    <span className="font-medium">${data?.benefitDetails?.admin?.toLocaleString("en-US")}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-xs text-gray-500 ml-4">Administrative charges for SPK management</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Loan */}
                    <div className="space-y-3">
                        <h5 className="font-medium text-gray-800">Loan</h5>
                        
                        <div className="space-y-2 ml-4">
                            {data?.loanDetails && data.loanDetails.length > 0 ? (
                            data.loanDetails.map((loan, index) => (
                                <div key={index} className="space-y-1">
                                <div className="flex justify-between">
                                    <span className="text-sm">{loan.loanName}</span>
                                    <span className="font-medium">${loan.instalmentAmount.toLocaleString("en-US")}</span>
                                </div>
                                {loan?.isPaused ? (
                                    <div className="text-sm text-gray-500">Loan Pause for this month</div>
                                ) : (
                                    <div className="flex justify-between">
                                        <span className="text-xs text-gray-500 ml-4">
                                            Monthly instalment ({loan.remainingInstalments} instalments remaining)
                                        </span>
                                    </div>
                                )}
                                </div>
                            ))
                            ) : (
                            <div className="text-sm text-gray-500">No active loans</div>
                            )}
                        </div>
                    </div>

                    {/* Taxes Subsection */}
                    <div className="space-y-3 pt-4">
                        <h5 className="font-medium text-gray-800">Taxes</h5>
                        
                        <div className="space-y-2 ml-4">
                            <div className="flex justify-between">
                                <span className="text-sm">Income Tax</span>
                                <div className="flex space-x-2">
                                    <span className="font-medium">$0.00</span>
                                    <button className="text-gray-400 hover:text-gray-600">
                                        <Pencil />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="flex justify-between">
                                <span className="text-sm">TN Professional Tax</span>
                                <span className="font-medium pe-[6%]">$0.00</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Net Pay Section */}
                <div className="w-full h-fit space-y-2">
                    <div className="bg-gray-100 px-6 py-3">
                        <div className="flex justify-between items-center">
                            <span className="font-bold text-lg">NET PAY</span>
                            <span className="text-xl font-bold">${data?.payrollCalculation?.netPay?.toLocaleString("en-US")}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons - Fixed at bottom */}
            <div className="w-full flex space-x-5 p-5 border-t bg-white">
                {status === "draft" && (
                    <button onClick={handleSubmit} className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-md font-medium">
                        Save
                    </button>
                )}
                <button onClick={handleView} className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-md font-medium">
                    Cancel
                </button>
            </div>
        </div>
    );
}

export default FormPayRunEmployeeDetail;
