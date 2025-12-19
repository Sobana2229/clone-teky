import { useEffect, useState } from "react";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import payScheduleStoreManagements from "../../../store/tdPayroll/setting/paySchedule";
import payrunStoreManagements from "../../../store/tdPayroll/payrun";
import ButtonReusable from "../buttonReusable";
import { toast } from "react-toastify";
import { CustomToast } from "../customToast";
import ReuseableInput from "../reuseableInput";
import MonthPicker from "./MonthPicker";
import { CalendarDotsIcon } from "@phosphor-icons/react";

function FormPauseLoan({setShowModal, data}) {
    const { loading, pauseLoan, getLoanPause, loanPauseData } = loanStoreManagements();
    const { fetchPaySchedule, payScheduleData } = payScheduleStoreManagements();
    const { getPayrunData, payrunDataHistory, payrunThisMonth } = payrunStoreManagements();
    
    const [formData, setFormData] = useState({
        pauseInstalment: 'scheduled',
        pauseDate: '',
        resumeDate: '',
        reason: ''
    });
    const [errors, setErrors] = useState({});
    const [disabledMonths, setDisabledMonths] = useState([]);
    const [minPauseDate, setMinPauseDate] = useState('');
    const [payrunMonth, setPayrunMonth] = useState('');
    
    const currentDate = new Date();
    const currentYearMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    const parseStartMonth = (startMonth) => {
        if (!startMonth) return null;
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                           'July', 'August', 'September', 'October', 'November', 'December'];
        const [monthName, year] = startMonth.split('-');
        const monthIndex = monthNames.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
        if (monthIndex !== -1 && year) {
            return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
        }
        return null;
    };

    useEffect(() => {
        const fetchData = async () => {
            const access_token = localStorage.getItem("accessToken");
            await fetchPaySchedule(access_token);
            await getPayrunData(access_token, { limit: 10, page: 1 }, 'history');
            await getPayrunData(access_token, {});
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (payrunThisMonth?.dataPaySchedule) {
            const dataPaySchedule = payrunThisMonth.dataPaySchedule;
            let activePayrunMonth = null;
            if (dataPaySchedule.payrunMonth) {
                activePayrunMonth = parseStartMonth(dataPaySchedule.payrunMonth);
            } else if (dataPaySchedule.startMonth) {
                activePayrunMonth = parseStartMonth(dataPaySchedule.startMonth);
            }
            
            if (activePayrunMonth) {
                setMinPauseDate(activePayrunMonth);
                setPayrunMonth(activePayrunMonth);
            } else {
                setMinPauseDate(currentYearMonth);
                setPayrunMonth(currentYearMonth);
            }
        } else if (payScheduleData) {
            const startMonth = payScheduleData?.startMonth;
            if (startMonth) {
                const parsed = parseStartMonth(startMonth);
                setMinPauseDate(parsed || currentYearMonth);
                setPayrunMonth(parsed || currentYearMonth);
            } else {
                setMinPauseDate(currentYearMonth);
                setPayrunMonth(currentYearMonth);
            }
        }
    }, [payrunThisMonth, payScheduleData, currentYearMonth]);

    useEffect(() => {
        if(!loanPauseData){
            const access_token = localStorage.getItem("accessToken");
            getLoanPause(access_token, data);
        }else{
            const pauseInstalment = loanPauseData.pauseInstalment || 'scheduled';
            const pauseDate = pauseInstalment === 'immediately' && !loanPauseData.pauseDate
                ? currentYearMonth
                : (loanPauseData.pauseDate || '');
            
            setFormData({
                pauseInstalment,
                pauseDate,
                resumeDate: loanPauseData.resumeDate || '',
                reason: loanPauseData.reason || ''
            });
        }
    }, [data, loanPauseData, currentYearMonth]);

    const handleInputChange = (field, value) => {
        setFormData(prev => {
            const updated = { ...prev, [field]: value };
            if (field === 'pauseInstalment' && value === 'immediately') {
                updated.pauseDate = currentYearMonth;
            }
            return updated;
        });
        
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const handleSubmit = async () => {
        const access_token = localStorage.getItem("accessToken");
        const finalPauseDate = formData.pauseInstalment === 'immediately' ? currentYearMonth : formData.pauseDate;
        
        const submitData = {
            pauseInstalment: formData.pauseInstalment,
            pauseDate: finalPauseDate,
            resumeDate: formData.resumeDate,
            reason: formData.reason
        };

        const response = await pauseLoan(access_token, submitData, data);
        if(response){
            await getLoanPause(access_token, data);
            toast(<CustomToast message={response} status={"success"} />, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                style: { background: 'transparent', boxShadow: 'none', padding: 0 }
            });
            setFormData({ pauseInstalment: 'scheduled', pauseDate: '', resumeDate: '', reason: '' });
            setShowModal(false);
        }
    };

    const cancel = () => setShowModal(false);

    return (
        <div className="w-full h-full flex-col flex items-start justify-start relative space-y-6">
            <div className="flex items-center justify-between w-full p-4 border-b border-dashed">
                <h2 className="text-lg font-semibold">Pause Loan Instalment</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="w-full px-5">
                <div className="w-full space-y-6 pb-5">
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                            Pause Instalment From <span className="text-red-500">*</span>
                        </label>
                        <div className="space-y-3">
                            <label className="flex items-center space-x-3">
                                <input type="radio" name="pauseInstalment" value="immediately"
                                    checked={formData.pauseInstalment === 'immediately'}
                                    onChange={(e) => handleInputChange('pauseInstalment', e.target.value)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                                <span className="text-sm text-gray-700">Immediately</span>
                            </label>
                            <label className="flex items-center space-x-3">
                                <input type="radio" name="pauseInstalment" value="scheduled"
                                    checked={formData.pauseInstalment === 'scheduled'}
                                    onChange={(e) => handleInputChange('pauseInstalment', e.target.value)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500" />
                                <span className="text-sm text-gray-700">On Scheduled Month</span>
                            </label>
                        </div>

                        {formData.pauseInstalment === 'scheduled' && (
                            <div className="mt-4">
                                <MonthPicker
                                    value={formData.pauseDate}
                                    onChange={(value) => handleInputChange('pauseDate', value)}
                                    minDate={minPauseDate || payrunMonth || currentYearMonth}
                                    disabledMonths={disabledMonths}
                                    error={!!errors.pauseDate}
                                    isBorderLeft={true}
                                    borderColor={"#DC2626"}
                                />
                                {errors.pauseDate && <p className="mt-1 text-sm text-red-600">{errors.pauseDate}</p>}
                            </div>
                        )}
                    </div>

                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                            Resume On
                            <span className="ml-2 inline-flex items-center justify-center w-4 h-4 bg-gray-400 text-white rounded-full text-xs">?</span>
                        </label>
                        <div className="pe-5 border rounded-md overflow-hidden border-l-4 border-l-[#DC2626] relative">
                            <input type="month" value={formData.resumeDate}
                                onChange={(e) => handleInputChange('resumeDate', e.target.value)}
                                min={(() => {
                                    if (formData.pauseInstalment === 'scheduled' && formData.pauseDate) {
                                        const [year, month] = formData.pauseDate.split('-').map(Number);
                                        const nextMonth = month === 12 ? 1 : month + 1;
                                        const nextYear = month === 12 ? year + 1 : year;
                                        return `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
                                    } else {
                                        if (payrunMonth) {
                                            const [year, month] = payrunMonth.split('-').map(Number);
                                            const nextMonth = month === 12 ? 1 : month + 1;
                                            const nextYear = month === 12 ? year + 1 : year;
                                            return `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
                                        }
                                        return currentYearMonth;
                                    }
                                })()}
                                className={`w-full px-3 py-2 focus:ring-0 outline-none  ${errors.resumeDate ? 'border-red-500' : 'border-gray-300'}`}
                            />
                          
                            <div
                                className="absolute text-xl right-2 top-1/2 transform -translate-y-1/2 cursor-pointer"
                            >
                                <CalendarDotsIcon className="text-[#1C1C1C4D]" />
                            </div>
                        </div>
                        {errors.resumeDate && <p className="mt-1 text-sm text-red-600">{errors.resumeDate}</p>}
                    </div>

                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                            Reason <span className="text-red-500">*</span>
                        </label>
                        <ReuseableInput as="textarea" id="reason" name="reason"
                            placeholder="Payment has been paused Now and resume later month"
                            value={formData.reason}
                            onChange={(e) => handleInputChange('reason', e.target.value)}
                            rows={2} isFocusRing={false} isBorderLeft={true} borderColor={"#DC2626"} maxLengthInput={100}
                        />
                    </div>
                </div>

                <div className="pt-5 border-t border-dashed w-full flex items-center justify-between space-x-3 pb-10">
                    <div className="flex items-center justify-start space-x-5">
                        <ButtonReusable title={"Save"} action={handleSubmit} isLoading={loading} />
                        {!loading && <ButtonReusable title={"Cancel"} action={cancel} isBLue={false} />}
                    </div>
                    <div className="flex items-center text-[#DC2626] border-s-4 border-s-[#DC2626] px-2 py-1 rounded-md">
                        indicates mandatory fields
                    </div>
                </div>
            </div>
        </div>
    );
}

export default FormPauseLoan;