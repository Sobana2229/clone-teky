import { Info } from "@phosphor-icons/react";
import payrunStoreManagements from "../../../store/tdPayroll/payrun";
import { useEffect } from "react";
import dayjs from "dayjs";
import { statusShowGlobal } from "../../../../data/dummy";

function RunPayroll({setShowForm, handleCreate}) {
    const { payrunThisMonth, getPayrunData, getPoiExitPayrun, payrunDataExitEmployeePoi } = payrunStoreManagements();
    useEffect(() => {
        if(!payrunThisMonth){
            const access_token = localStorage.getItem("accessToken");
            getPayrunData(access_token);
        }
    }, [])

    useEffect(() => {
        if(!payrunDataExitEmployeePoi){
            const access_token = localStorage.getItem("accessToken");
            getPoiExitPayrun(access_token);
        }
    }, []);

    const shouldShowPayrun = () => {
        // Jika status sudah "paid", tidak perlu ditampilkan lagi
        if (payrunThisMonth?.checkPayrun?.status === "paid") {
            return false;
        }

        const today = dayjs();
        const todayDate = today.date();
        
        if (payrunThisMonth?.dataPaySchedule?.payOn === "day") {
            const payDay = parseInt(payrunThisMonth?.dataPaySchedule?.payDay);
            // Tampilkan payrun mulai dari payDay sampai status menjadi "paid"
            return todayDate >= payDay;
        } else {
            // Untuk last day of month
            const lastDayOfMonth = today.endOf('month').date();
            // Tampilkan payrun mulai dari lastDayOfMonth sampai status menjadi "paid"
            return todayDate >= lastDayOfMonth;
        }
    };
    return (
        <div className="w-full h-full flex-col flex items-start justify-start relative p-5 space-y-6">
            {shouldShowPayrun() && (
                <>
                    <div className="flex items-center justify-center space-x-2">
                        <h1 className="font-medium text-xl">
                            Process Pay Run for {dayjs(payrunThisMonth?.dataPaySchedule?.payDate).format("MMMM YYYY")}
                        </h1>
                        <div className={
                            `py-0.5 px-3 rounded-sm capitalize
                            ${payrunThisMonth?.checkPayrun?.status == "paymentDue" ? "bg-orange-200 text-orange-500" : 
                                payrunThisMonth?.checkPayrun?.status == "paid" ? "bg-green-200 text-green-500" :
                                payrunThisMonth?.checkPayrun?.status == "draft" ? "bg-gray-td-200 text-gray-td-500" : 
                                payrunThisMonth?.checkPayrun?.status == "reject" ? "bg-red-td-500 text-white" : 
                                "bg-blue-td-500 text-white"
                            }`
                        }>{payrunThisMonth?.checkPayrun?.status ? statusShowGlobal[payrunThisMonth?.checkPayrun?.status] : "ready"}</div>
                    </div>
                    <div className="w-1/2 border-s border-gray-500 rounded-md shadow-md p-5 space-y-10">
                        <div className="w-full flex items-center justify-between">
                            <div className="flex space-x-5">
                                <div className="flex flex-col items-start justify-start pe-10 border-e-2 space-y-1">
                                    <p className="font-light">Employees' Net Pay</p>
                                    <h3 className="font-medium text-lg">${payrunThisMonth?.totalNetMonthly?.toLocaleString("en-US")}</h3>
                                </div>
                                <div className="flex flex-col items-start justify-start pe-10 border-e-2 space-y-1">
                                    <p className="font-light">Payment Date</p>
                                    <h3 className="font-medium text-lg">{dayjs(payrunThisMonth?.dataPaySchedule?.payDate).format("DD/MM/YYYY")}</h3>
                                </div>
                                <div className="flex flex-col items-start justify-start pe-10 space-y-1">
                                    <p className="font-light">No. of Employees</p>
                                    <h3 className="font-medium text-lg">{payrunThisMonth?.countEmployees}</h3>
                                </div>
                            </div>

                            <button onClick={handleCreate} className="py-2 px-3 bg-blue-500 rounded-md text-white">{
                                payrunThisMonth?.checkPayrun?.status ? "View Detail" : "Create Pay"
                            }</button>
                        </div>
                        <div className="flex items-center justify-start space-x-2">
                            <Info/>
                            <p className="text-sm font-normal">Please approve this payroll on or before {dayjs(payrunThisMonth?.dataPaySchedule?.payDate).format("DD/MM/YYYY")}.</p>
                        </div>
                    </div>
                </>
            )}

           {payrunDataExitEmployeePoi?.length > 0 && (
                <>
                {payrunDataExitEmployeePoi?.map((item, index) => (
                    <>
                        <div className="flex items-center justify-center space-x-2">
                            <h1 className="font-medium text-xl">
                                final settlement Payroll
                            </h1>
                            <div className={
                                `py-0.5 px-3 rounded-sm capitalize
                                ${item?.status == "paymentDue" ? "bg-orange-200 text-orange-500" : 
                                    item?.status == "paid" ? "bg-green-200 text-green-500" :
                                    item?.status == "draft" ? "bg-gray-td-200 text-gray-td-500" : 
                                    item?.status == "reject" ? "bg-red-td-500 text-white" : 
                                    "bg-blue-td-500 text-white"
                                }`
                            }>{item?.status ? statusShowGlobal[item?.status] : "ready"}</div>
                        </div>

                        <div className="w-1/2 border-s border-gray-500 rounded-md shadow-md p-5 space-y-10">
                            <div className="w-full flex items-center justify-between">
                                <div className="flex space-x-5">
                                    <div className="flex flex-col items-start justify-start pe-10 border-e-2 space-y-1">
                                        <p className="font-light">Employees' Net Pay</p>
                                        <h3 className="font-medium text-lg">${payrunDataExitEmployeePoi?.receivableAmount?.toLocaleString("en-US")}</h3>
                                    </div>
                                    <div className="flex flex-col items-start justify-start pe-10 border-e-2 space-y-1">
                                        <p className="font-light">Payment Date</p>
                                        <h3 className="font-medium text-lg">{dayjs(payrunDataExitEmployeePoi?.lastWorkingDay).format("DD/MM/YYYY")}</h3>
                                    </div>
                                    <div className="flex flex-col items-start justify-start pe-10 space-y-1">
                                        <p className="font-light">Employee</p>
                                        <h3 className="font-medium text-lg">
                                            {item?.Employee?.firstName} {item?.Employee?.middleName} {item?.Employee?.lastName}
                                        </h3>
                                    </div>
                                </div>

                                <button onClick={handleCreate} className="py-2 px-3 bg-blue-500 rounded-md text-white">{
                                    payrunThisMonth?.checkPayrun?.status ? "View Detail" : "Create Pay"
                                }</button>
                            </div>
                            <div className="flex items-center justify-start space-x-2">
                                <Info/>
                                <p className="text-sm font-normal">Please approve this payroll on or before {dayjs(payrunThisMonth?.dataPaySchedule?.payDate).format("DD/MM/YYYY")}.</p>
                            </div>
                        </div>
                    </>
                ))}
                </>
            )}
        </div>
    );
}

export default RunPayroll;