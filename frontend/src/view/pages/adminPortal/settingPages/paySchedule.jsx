import { useEffect, useState } from "react";
import payScheduleStoreManagements from "../../../../store/tdPayroll/setting/paySchedule";
import FormPaySchedule from "../../../component/paySchedule/formPaySchedule";
import HeaderReusable from "../../../component/setting/headerReusable";
import LoadingIcon from "../../../component/loadingIcon";
import { CalendarBlankIcon, CalendarCheck, CalendarDot, CalendarDots, CalendarPlus, Lightbulb, PencilSimple } from "@phosphor-icons/react";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import Modal from "react-modal";
import FormModal from "../../../component/formModal";
import { getOrdinal } from "../../../../../data/dummy";
dayjs.extend(customParseFormat);
function PaySchedule() {
    const { fetchPaySchedule, payScheduleData, loading } = payScheduleStoreManagements();
    const [showForm, setShowForm] = useState(false);
    const [dataPaySchedule, setDataPaySchedule] = useState(null);
    const [showModalDelete, setShowModalDelete] = useState(false);

    useEffect(() => {
        if(!payScheduleData){
            const access_token = localStorage.getItem("accessToken");
            fetchPaySchedule(access_token);
        }
    }, [])

    const handleShowModalDelete = () => {
        setShowModalDelete(true);
    }

    const handleCancelForm = () => {
        setShowForm(false);
    }
    return (
        <div className={`w-full h-full flex-col flex rounded-md ${loading ? "items-center justify-center" : "items-start justify-start"}`}>
            {loading ? 
                <div className="w-5 h-5">
                    <LoadingIcon color="white" /> 
                </div>
                : 
                <div className={`w-full flex items-center justify-start`}>
                    {(!showForm && payScheduleData) ? 
                        <div className="w-full">
                            {/* Note */}
                            <div className="flex items-center bg-[#FFD08F] p-3 rounded-md mb-4 text-sm">
                                <Lightbulb size={15} className="mr-2 text-orange-800" />
                                <span className="text-gray-td-500">
                                    <b className="font-medium text-black">Note:</b> Pay Schedule cannot be edited once you process the first pay run.
                                </span>
                            </div>

                            {/* Pay Schedule Info */}
                            <div className="flex h-full flex-col rounded-md">
                                <div className="w-full grid grid-cols-2 gap-10">
                                    <div className="bg-white rounded-xl p-10">
                                        <div className="space-y-5">
                                            <div className="w-full flex items-center justify-start space-x-2">
                                                <h2 className="text-2xl font-semibold text-blue-td-500">
                                                    This Organisation&apos;s payroll runs on this schedule.
                                                </h2>
                                            </div>

                                            <div className="w-full flex items-start justify-between text-lg">
                                                <table className="w-full">
                                                    <tbody>
                                                        <tr className="">
                                                            <td className="w-[90%] p-5 flex items-center justify-start space-x-2">
                                                                <div className="w-fit flex items-center justify-center bg-blue-td-50 rounded-md p-1">
                                                                    <CalendarBlankIcon className="text-blue-td-700 texsm" />
                                                                </div>
                                                                <p>
                                                                    Pay Frequency
                                                                </p>
                                                            </td>
                                                            <td className="p-5 font-normal">{payScheduleData?.salaryCalculation == "actual" ? "Every month" : `Every ${payScheduleData?.orgWorkingDays} of working days`}</td>
                                                        </tr>
                                                        <tr className="">
                                                            <td className="w-[90%] p-5 flex items-center justify-start space-x-2">
                                                                <div className="w-fit flex items-center justify-center bg-blue-td-50 rounded-md p-1">
                                                                    <CalendarDots className="text-blue-td-700 texsm" />
                                                                </div>
                                                                <p>
                                                                    Working Days
                                                                </p>
                                                            </td>
                                                            <td className="p-5 font-normal">{payScheduleData?.workDays?.join(", ")}</td>
                                                        </tr>
                                                        <tr className="">
                                                            <td className="w-[90%] p-5 flex items-center justify-start space-x-2">
                                                                <div className="w-fit flex items-center justify-center bg-blue-td-50 rounded-md p-1">
                                                                    <CalendarCheck className="text-blue-td-700 texsm" />
                                                                </div>
                                                                <p>
                                                                    Pay Day
                                                                </p>
                                                            </td>
                                                            <td className="p-5 font-normal">
                                                                <p>
                                                                    {payScheduleData?.payOn === "day"
                                                                    ? `${getOrdinal(payScheduleData?.payDay)} of every month`
                                                                    : "Last day of every month"}{" "}
                                                                    <span
                                                                    onClick={handleShowModalDelete}
                                                                    className="text-blue-td-500 cursor-pointer"
                                                                    >
                                                                    (change)
                                                                    </span>
                                                                </p>
                                                            </td>
                                                        </tr>
                                                        <tr className="">
                                                            <td className="w-[90%] p-5 flex items-center justify-start space-x-2">
                                                                <div className="w-fit flex items-center justify-center bg-blue-td-50 rounded-md p-1">
                                                                    <CalendarDot className="text-blue-td-700 texsm" />
                                                                </div>
                                                                <p>
                                                                    First Pay Period
                                                                </p>
                                                            </td>
                                                            <td className="p-5 font-normal">{payScheduleData?.startMonth?.replace("-", " ")}</td>
                                                        </tr>
                                                        <tr className="">
                                                            <td className="w-[90%] p-5 flex items-center justify-start space-x-2">
                                                                <div className="w-fit flex items-center justify-center bg-blue-td-50 rounded-md p-1">
                                                                    <CalendarPlus className="text-blue-td-700 texsm" />
                                                                </div>
                                                                <p>
                                                                    First Pay Date
                                                                </p>
                                                            </td>
                                                            <td className="p-5 font-normal">
                                                                {payScheduleData?.payDate 
                                                                    ? dayjs(payScheduleData.payDate).format("DD") 
                                                                    : "-"}
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-lg overflow-hidden p-5">
                                        {/* Header Tabs */}
                                        <div className="flex">
                                            <div className="flex-1 bg-[#DB6E00] text-white px-6 py-4 rounded-tl-md">
                                                <h2 className="text-lg font-semibold text-center">Upcoming Payrolls</h2>
                                            </div>
                                            <div className="flex-1 bg-[#016558] text-white px-6 py-4 rounded-tr-md">
                                                <h2 className="text-lg font-semibold text-center">Past Payrolls</h2>
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="flex min-h-96">
                                            {/* Upcoming Payrolls */}
                                            <div className="flex-1 bg-[#FFF3E0] p-6">
                                                <div className="space-y-6">
                                                    {/* First upcoming payroll */}
                                                    <div className="flex items-start gap-3">
                                                        <div className="relative">
                                                            <div className="w-3 h-3 rounded-full bg-[#DB6E00] mt-2 flex-shrink-0 relative z-20"></div>
                                                            <div className="w-4 h-24 bg-[#FFD08F] rounded-full absolute top-1 -left-0.5"></div>
                                                        </div>
                                                        <div>
                                                            <h3 className="font-semibold text-gray-900 text-lg">
                                                                {payScheduleData?.startMonth || ""}
                                                            </h3>
                                                            <p className="text-gray-600 text-sm">
                                                                Pay Date : {payScheduleData?.payDate 
                                                                    ? dayjs(payScheduleData.payDate).format("DD/MM/YYYY") 
                                                                    : "03/09/2025"}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Generate next 4 upcoming payrolls */}
                                                    {[1, 2, 3, 4].map((monthOffset, idx) => (
                                                        <div key={monthOffset} className="flex items-start gap-3">
                                                            <div className="relative">
                                                                <div className="w-3 h-3 rounded-full bg-[#DB6E00] mt-2 flex-shrink-0 relative z-20"></div>
                                                                {idx < 3 && (
                                                                    <div className="w-4 h-24 bg-[#FFD08F] rounded-full absolute top-1 -left-0.5"></div>
                                                                )}
                                                            </div>
                                                            <div>
                                                                <h3 className="font-semibold text-gray-900 text-lg">
                                                                    {payScheduleData?.startMonth
                                                                        ? dayjs(payScheduleData.startMonth, "MMMM-YYYY")
                                                                            .add(monthOffset, "month")
                                                                            .format("MMMM-YYYY")
                                                                        : dayjs("2025-08", "YYYY-MM")
                                                                            .add(monthOffset, "month")
                                                                            .format("MMMM-YYYY")}
                                                                </h3>
                                                                <p className="text-gray-600 text-sm">
                                                                    Pay Date : {payScheduleData?.payDate
                                                                        ? dayjs(payScheduleData.payDate).add(monthOffset, "month").format("DD/MM/YYYY")
                                                                        : dayjs("2025-09-03").add(monthOffset, "month").format("DD/MM/YYYY")}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Past Payrolls */}
                                            <div className="flex-1 bg-[#D5FAF2] p-6">
                                                <div className="space-y-6">
                                                    {(() => {
                                                        const createdAt = dayjs(payScheduleData?.createdAt);
                                                        const now = dayjs();
                                                        const monthsDiff = now.diff(createdAt, "month");
                                                        const totalItems = monthsDiff + 1;
                                                        
                                                        return Array.from({ length: totalItems }, (_, i) => i).map((monthOffset, idx) => {
                                                            const payrollMonth = createdAt.add(monthOffset, "month").format("MMMM-YYYY");
                                                            const payrollDate = createdAt.add(monthOffset, "month").format("DD/MM/YYYY");

                                                            return (
                                                                <div key={monthOffset} className="flex items-start gap-3">
                                                                    <div className="relative">
                                                                        <div className="w-3 h-3 rounded-full bg-[#016558] mt-2 flex-shrink-0 relative z-20"></div>
                                                                        {/* Tampilkan garis vertical hanya jika bukan item terakhir */}
                                                                        {idx < totalItems - 1 && (
                                                                            <div className="w-4 h-24 bg-[#A6F2E3] rounded-full absolute top-1 -left-0.5"></div>
                                                                        )}
                                                                    </div>
                                                                    <div>
                                                                        <h3 className="font-semibold text-gray-900 text-lg">{payrollMonth}</h3>
                                                                        <p className="text-gray-600 text-sm">Pay Date : {payrollDate}</p>
                                                                    </div>
                                                                </div>
                                                            );
                                                        });
                                                    })()}
                                                </div>
                                            </div>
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


            <Modal
                isOpen={showModalDelete}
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
                    setShowModal={setShowModalDelete} 
                    formFor={"payScheduleDelete"}
                    setShowForm={setShowForm} 
                />
            </Modal>
        </div>
    );
}

export default PaySchedule;
  