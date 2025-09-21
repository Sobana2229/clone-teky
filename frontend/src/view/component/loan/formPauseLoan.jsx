import { useEffect, useState } from "react";
import loanStoreManagements from "../../../store/tdPayroll/loan";
import ButtonReusable from "../buttonReusable";
import { toast } from "react-toastify";
import { CustomToast } from "../customToast";

function FormPauseLoan({setShowModal, data}) {
    const { loading, pauseLoan, getLoanPause, loanPauseData } = loanStoreManagements();
    const [formData, setFormData] = useState({
        pauseInstalment: 'scheduled',
        pauseDate: '',
        resumeDate: '',
        reason: ''
    });
    const [errors, setErrors] = useState({});
    const currentDate = new Date();
    const currentYearMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    useEffect(() => {
        if(!loanPauseData){
            const access_token = localStorage.getItem("accessToken");
            getLoanPause(access_token, data);
        }else{
            setFormData({
                pauseInstalment: loanPauseData.pauseInstalment || 'scheduled',
                pauseDate: loanPauseData.pauseDate || '',
                resumeDate: loanPauseData.resumeDate || '',
                reason: loanPauseData.reason || ''
            });
        }
    }, [data, loanPauseData]);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: ''
            }));
        }
    };

    const handleSubmit = async () => {
        const access_token = localStorage.getItem("accessToken");
        const submitData = {
            pauseInstalment: formData.pauseInstalment,
            pauseDate: formData.pauseInstalment === 'immediately' ? 
                'immediately' : 
                formData.pauseDate,
            resumeDate: formData.resumeDate,
            reason: formData.reason
        };

        const response = await pauseLoan(access_token, submitData, data);
        if(response){
            const access_token = localStorage.getItem("accessToken");
            await getLoanPause(access_token, data);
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
            setFormData({
                pauseInstalment: 'scheduled',
                pauseDate: '',
                resumeDate: '',
                reason: ''
            })
            setShowModal(false)
        }
    };

    const cancel = () => {
        setShowModal(false)
    }

    return (
        <div className="w-full h-full flex-col flex items-start justify-start relative space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between w-full p-4 border-b">
                <h2 className="text-lg font-semibold">Pause Loan Instalment</h2>
                <button 
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
                >
                    ✕
                </button>
            </div>
            <div className="w-full px-5">
                <div className="w-full space-y-6 pb-5">
                    {/* Pause Instalment From */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                            Pause Instalment From <span className="text-red-500">*</span>
                        </label>
                        
                        <div className="space-y-3">
                            <label className="flex items-center space-x-3">
                                <input
                                    type="radio"
                                    name="pauseInstalment"
                                    value="immediately"
                                    checked={formData.pauseInstalment === 'immediately'}
                                    onChange={(e) => handleInputChange('pauseInstalment', e.target.value)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700">Immediately</span>
                            </label>
                            
                            <label className="flex items-center space-x-3">
                                <input
                                    type="radio"
                                    name="pauseInstalment"
                                    value="scheduled"
                                    checked={formData.pauseInstalment === 'scheduled'}
                                    onChange={(e) => handleInputChange('pauseInstalment', e.target.value)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700">On Scheduled Month</span>
                            </label>
                        </div>

                        {/* Scheduled Month Selection */}
                        {formData.pauseInstalment === 'scheduled' && (
                            <div className="mt-4">
                                <input
                                    type="month"
                                    value={formData.pauseDate}
                                    onChange={(e) => handleInputChange('pauseDate', e.target.value)}
                                    min={currentYearMonth}
                                    className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                        errors.pauseDate ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                />
                                {errors.pauseDate && (
                                    <p className="mt-1 text-sm text-red-600">{errors.pauseDate}</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Resume On */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                            Resume On
                            <span className="ml-2 inline-flex items-center justify-center w-4 h-4 bg-gray-400 text-white rounded-full text-xs">
                                ?
                            </span>
                        </label>
                        
                        <input
                            type="month"
                            value={formData.resumeDate}
                            onChange={(e) => handleInputChange('resumeDate', e.target.value)}
                            min={formData.pauseInstalment === 'scheduled' ? formData.pauseDate : currentYearMonth}
                            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                errors.resumeDate ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        {errors.resumeDate && (
                            <p className="mt-1 text-sm text-red-600">{errors.resumeDate}</p>
                        )}
                    </div>

                    {/* Reason */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                            Reason <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            placeholder="Enter a Reason for Pausing the Loan"
                            value={formData.reason}
                            onChange={(e) => handleInputChange('reason', e.target.value)}
                            maxLength={100}
                            rows={4}
                            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
                                errors.reason ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        <div className="flex justify-between items-center">
                            {errors.reason && (
                                <p className="text-sm text-red-600">{errors.reason}</p>
                            )}
                            <p className="text-sm text-gray-500 ml-auto">
                                Max 100 characters ({formData.reason.length}/100)
                            </p>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-5 border-t w-full flex items-center justify-start space-x-3 pb-10">
                    <ButtonReusable title={"Save"} action={handleSubmit} isLoading={loading} />
                    {!loading && <ButtonReusable title={"Cancel"} action={cancel} isBLue={false} />}
                </div>
            </div>
        </div>
    );
}

export default FormPauseLoan;