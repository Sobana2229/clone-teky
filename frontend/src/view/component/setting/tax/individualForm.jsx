import { useState } from "react";
import Select from "react-select";

function IndividualForm() {
    const [formData, setFormData] = useState({
        ieNumber: '',
        registerDate: '',
        individualTapAccountNo: '',
        individualSCPAccountNo: '',
        individualEmployeeName: '',
        rocNumberObtain: '',
        taxPaymentFrequency: 'Monthly',
        deductorType: 'Employee',
        deductorName: '',
        deductorFatherName: '',
        deductorDesignation: ''
    });

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = () => {
        console.log(formData);
    };

    return (
        <div className="">
            <div className="space-y-6">
                {/* Individual Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            IE Number <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.ieNumber}
                            onChange={(e) => handleInputChange('ieNumber', e.target.value.toUpperCase())}
                            placeholder="IE/00007538"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            maxLength={12}
                        />
                        <div className="text-xs text-gray-500 mt-1">{formData.ieNumber.length}/12</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Register Date
                        </label>
                        <input
                            type="date"
                            value={formData.registerDate}
                            onChange={(e) => handleInputChange('registerDate', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            TAP Account No <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.individualTapAccountNo}
                            onChange={(e) => handleInputChange('individualTapAccountNo', e.target.value)}
                            placeholder="000075381"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            maxLength={9}
                        />
                        <div className="text-xs text-gray-500 mt-1">{formData.individualTapAccountNo.length}/9</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            SCP Account No <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.individualSCPAccountNo}
                            onChange={(e) => handleInputChange('individualSCPAccountNo', e.target.value)}
                            placeholder="000075381"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            maxLength={9}
                        />
                        <div className="text-xs text-gray-500 mt-1">{formData.individualSCPAccountNo.length}/9</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Individual Employee Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.individualEmployeeName}
                            onChange={(e) => handleInputChange('individualEmployeeName', e.target.value)}
                            placeholder="Mubasir"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            ROC Number (Obtain)
                        </label>
                        <input
                            type="text"
                            value={formData.rocNumberObtain}
                            onChange={(e) => handleInputChange('rocNumberObtain', e.target.value.toUpperCase())}
                            placeholder="RC/00007538"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            maxLength={11}
                        />
                        <div className="text-xs text-gray-500 mt-1">{formData.rocNumberObtain.length}/11</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Tax Payment Frequency <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.taxPaymentFrequency}
                            onChange={(e) => handleInputChange('taxPaymentFrequency', e.target.value)}
                            disabled
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>

                {/* Tax Deductor Details */}
                <div className="border-t pt-6">
                    <h3 className="text-lg font-medium mb-4 text-gray-800">Tax Deductor Details</h3>
                    
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            Deductor's Type
                        </label>
                        <div className="flex space-x-6">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="deductorType"
                                    value="Employee"
                                    checked={formData.deductorType === 'Employee'}
                                    onChange={(e) => handleInputChange('deductorType', e.target.value)}
                                    className="mr-2 text-blue-600"
                                />
                                Employee
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="deductorType"
                                    value="Non-Employee"
                                    checked={formData.deductorType === 'Non-Employee'}
                                    onChange={(e) => handleInputChange('deductorType', e.target.value)}
                                    className="mr-2 text-blue-600"
                                />
                                Non-Employee
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Deductor's Name
                            </label>
                            <Select
                                options={[{value: "", label: "Select a Tax Deductor"}]}
                                onChange={(selected) => handleInputChange('deductorName', selected?.value || '')}
                                placeholder="Select a Tax Deductor"
                                className="react-select-container"
                                classNamePrefix="react-select"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Deductor's Father's Name
                            </label>
                            <input
                                type="text"
                                value={formData.deductorFatherName}
                                onChange={(e) => handleInputChange('deductorFatherName', e.target.value)}
                                placeholder="Enter father's name"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {formData.deductorType === 'Non-Employee' && (
                            <div className="col-span-1 md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Deductor's Designation
                                </label>
                                <input
                                    type="text"
                                    value={formData.deductorDesignation}
                                    onChange={(e) => handleInputChange('deductorDesignation', e.target.value)}
                                    placeholder="Enter designation"
                                    className="w-[48%] px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Submit Section */}
                <div className="flex justify-between items-center pt-6 border-t">
                    <button
                        onClick={handleSubmit}
                        className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200"
                    >
                        Save
                    </button>
                    <p className="text-sm text-gray-500">
                        <span className="text-red-500">* Indicates mandatory fields</span>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default IndividualForm;