import { useEffect, useState } from "react";
import payScheduleStoreManagements from "../../../../store/tdPayroll/setting/paySchedule";
import FormPaySchedule from "../../../component/paySchedule/formPaySchedule";
import HeaderReusable from "../../../component/setting/headerReusable";
import LoadingIcon from "../../../component/loadingIcon";
import { CalendarBlank, PencilSimple } from "@phosphor-icons/react";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);

function PaySchedule() {
    const { fetchPaySchedule, payScheduleData, loading } = payScheduleStoreManagements();
    const [showForm, setShowForm] = useState(false);
    const [dataPaySchedule, setDataPaySchedule] = useState(null);

    useEffect(() => {
        if(!payScheduleData){
            const access_token = localStorage.getItem("accessToken");
            fetchPaySchedule(access_token);
        }
    }, [])

    const handleEdit = () => {
        setShowForm(true);
        setDataPaySchedule({
            workDays: payScheduleData?.workDays,
            salaryCalculation: payScheduleData?.salaryCalculation,
            orgWorkingDays: payScheduleData?.orgWorkingDays,
            payOn: payScheduleData?.payOn,
            payDay: payScheduleData?.payDay,
            startMonth: payScheduleData?.startMonth,
            payDate: payScheduleData?.payDate 
                ? dayjs(payScheduleData.payDate).format("DD/MM/YYYY") 
                : null
        })
    }

    const handleCancelForm = () => {
        setShowForm(false);
    }
    return (
        <div className={`w-full h-full flex-col flex ${loading ? "items-center justify-center" : "items-start justify-start"}`}>
            <HeaderReusable title="Pay Schedule"/>
            {loading ? 
                <div className="w-5 h-5">
                    <LoadingIcon color="white" /> 
                </div>
                : 
                <div className={`w-full flex items-center justify-start`}>
                    {(!showForm && payScheduleData) ? 
                        <div className="w-full">
                            {/* Note */}
                            <div className="flex items-center bg-yellow-50 text-yellow-700 p-3 rounded-lg mb-4 text-sm">
                                <CalendarBlank size={20} className="mr-2" />
                                <span>
                                    <b>Note:</b> Pay Schedule cannot be edited once you process the first pay run.
                                </span>
                            </div>

                            {/* Pay Schedule Info */}
                            <div className="flex h-full flex-col p-6">
                                <div className="space-y-5">
                                    <div className="w-full flex items-center justify-start space-x-2">
                                        <h2 className="text-lg font-semibold">
                                            This Organisation&apos;s payroll runs on this schedule.
                                        </h2>
                                        {/* Edit Icon (opsional) */}
                                        <button onClick={handleEdit} className="rounded-full bg-gray-100 w-7 h-7 flex items-center justify-center">
                                            <PencilSimple size={16} />
                                        </button>
                                    </div>

                                    <div className="w-full flex items-start justify-start">
                                        <table className="w-[500px] border-r">
                                            <tbody>
                                                <tr className="">
                                                    <td className="w-48 p-2">Pay Frequency</td>
                                                    <td className="p-2 font-semibold">{payScheduleData?.salaryCalculation == "actual" ? "Every month" : `Every ${payScheduleData?.orgWorkingDays} of working days`}</td>
                                                </tr>
                                                <tr className="">
                                                    <td className="w-48 p-2">Working Days</td>
                                                    <td className="p-2 font-semibold">{payScheduleData?.workDays?.join(", ")}</td>
                                                </tr>
                                                <tr className="">
                                                    <td className="w-48 p-2">Pay Day</td>
                                                    <td className="p-2 font-semibold">{payScheduleData?.payOn  == "day" ? payScheduleData?.payDay + " of every month" : "Last day of every month"}</td>
                                                </tr>
                                                <tr className="">
                                                    <td className="w-48 p-2">First Pay Period</td>
                                                    <td className="p-2 font-semibold">{payScheduleData?.startMonth}</td>
                                                </tr>
                                                <tr>
                                                    <td className="w-48 p-2">First Pay Date</td>
                                                    <td className="p-2 font-semibold">
                                                        {payScheduleData?.payDate 
                                                            ? dayjs(payScheduleData.payDate).format("DD/MM/YYYY") 
                                                            : "-"}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>

                                        {/* Upcoming Payrolls */}
                                        <div className="w-fit h-full px-4 space-y-4">
                                            <h1 className="text-lg font-semibold">Upcoming Payrolls</h1>
                                            <ul className="space-y-5 text-gray-500">
                                                <li>
                                                    <div className="flex items-start gap-2">
                                                        <span className="w-2 h-2 mt-2 rounded-full bg-gray-400"></span>
                                                        <div>
                                                            <p className="font-semibold">{payScheduleData?.startMonth}</p>
                                                            <p className="text-sm">Pay Date : 
                                                                <span>
                                                                    {payScheduleData?.payDate 
                                                                        ? dayjs(payScheduleData.payDate).format("DD/MM/YYYY") 
                                                                        : "-"}
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </li>
                                                <li>
                                                    <div className="flex items-start gap-2">
                                                        <span className="w-2 h-2 mt-2 rounded-full bg-gray-400"></span>
                                                        <div>
                                                            <p className="font-semibold">
                                                                {payScheduleData?.startMonth
                                                                    ? dayjs(payScheduleData.startMonth, "MMMM-YYYY")
                                                                        .add(1, "month")
                                                                        .format("MMMM-YYYY")
                                                                    : "-"}
                                                            </p>
                                                            <p className="text-sm">
                                                                Pay Date : 
                                                                <span>
                                                                    {payScheduleData?.payDate
                                                                    ? dayjs(payScheduleData.payDate).add(1, "month").format("DD/MM/YYYY")
                                                                    : "-"}
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        : 
                        <FormPaySchedule handleCancelForm={handleCancelForm} dataPaySchedule={dataPaySchedule} />
                    }
                </div>
            }
        </div>
    );
}

export default PaySchedule;
  