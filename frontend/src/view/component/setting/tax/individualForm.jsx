import { useEffect, useState } from "react";
import Select from "react-select";
import { toast } from "react-toastify";
import taxStoreManagements from "../../../../store/tdPayroll/setting/tax";
import employeeStoreManagements from "../../../../store/tdPayroll/employee";

function IndividualForm() {
    const { createTax, fetchTax, taxIndividualData, updateTax, clearTaxData } = taxStoreManagements();
    const { getEmployeeOverview, dataEmployeesOptions } = employeeStoreManagements();
    const [formData, setFormData] = useState({
        ieNumber: '',
        registerDate: '',
        tapAccountNo: '',
        scpAccountNo: '',
        individualEmployerName: '',
        rocNumber: '',
        taxPaymentFrequency: 'Monthly',
        deductorTypeSection: 'Employee',
        deductorName: '',
        deductorIdNumber: null,
        deductorDesignation: '',
        deductorType: '',
        deductorUuid: ''
    });

    useEffect(() => {
        if (!dataEmployeesOptions) {
            const access_token = localStorage.getItem("accessToken");
            getEmployeeOverview(access_token, "employeeOptions");
        }
    }, []);

    useEffect(() => {
        if (taxIndividualData) {
            setFormData({
                ieNumber: taxIndividualData.ieNumber || '',
                registerDate: taxIndividualData.registerDate
                    ? new Date(taxIndividualData.registerDate).toISOString().split('T')[0]
                    : '',
                tapAccountNo: taxIndividualData.tapAccountNo || '',
                scpAccountNo: taxIndividualData.scpAccountNo || '',
                individualEmployerName: taxIndividualData.individualEmployerName || '',
                rocNumber: taxIndividualData.rocNumber || '',
                taxPaymentFrequency: taxIndividualData.taxPaymentFrequency || 'Monthly',
                deductorTypeSection: taxIndividualData.isEmployee ? 'Employee' : 'Non-Employee',
                deductorName: taxIndividualData.deductorName || '',
                deductorIdNumber: Number(taxIndividualData.deductorIdNumber) || '',
                deductorDesignation: taxIndividualData.deductorDesignation || '',
                deductorType: taxIndividualData.deductorType || '',
                deductorUuid: taxIndividualData.deductorUuid
            });
        } else {
            const access_token = localStorage.getItem("accessToken");
            fetchTax(access_token, "individual");
        }
    }, [taxIndividualData]);

    const handleInputChange = (field, value, additionalInfo) => {
        if (field === 'deductorTypeSection') {
            if (value === 'Employee') {
                setFormData(prev => ({
                    ...prev,
                    [field]: value,
                    deductorIdNumber: taxIndividualData.isEmployee ? Number(taxIndividualData.deductorIdNumber) : "",
                }));
            } else if (value === 'Non-Employee') {
                setFormData(prev => ({
                    ...prev,
                    [field]: value,
                    deductorIdNumber: !taxIndividualData.isEmployee ? Number(taxIndividualData.deductorIdNumber) : "",
                }));
            }
        } else if (field === 'deductorUuid') {
            setFormData(prev => ({
                ...prev,
                deductorName: value,
                deductorIdNumber: additionalInfo,
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const handleSubmit = async () => {
        const body = { ...formData, 
            deductorIdNumber: Number(formData?.deductorIdNumber),
            isEmployee: formData.deductorTypeSection === 'Employee' 
        };
        const access_token = localStorage.getItem("accessToken");
        let response;

        if (taxIndividualData) {
            response = await updateTax(body, access_token, "individual", taxIndividualData.uuid);
        } else {
            response = await createTax(body, access_token, "individual");
        }

        if (response) {
            await fetchTax(access_token, "individual");
            await clearTaxData("company");
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            });
        }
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
                            value={formData.tapAccountNo}
                            onChange={(e) => handleInputChange('tapAccountNo', e.target.value)}
                            placeholder="000075381"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            maxLength={9}
                        />
                        <div className="text-xs text-gray-500 mt-1">{formData.tapAccountNo.length}/9</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            SCP Account No <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.scpAccountNo}
                            onChange={(e) => handleInputChange('scpAccountNo', e.target.value)}
                            placeholder="000075381"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            maxLength={9}
                        />
                        <div className="text-xs text-gray-500 mt-1">{formData.scpAccountNo.length}/9</div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Individual Employer Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.individualEmployerName}
                            onChange={(e) => handleInputChange('individualEmployerName', e.target.value)}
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
                            value={formData.rocNumber}
                            onChange={(e) => handleInputChange('rocNumber', e.target.value.toUpperCase())}
                            placeholder="RC/00007538"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            maxLength={11}
                        />
                        <div className="text-xs text-gray-500 mt-1">{formData.rocNumber.length}/11</div>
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
                                    name="deductorTypeSection"
                                    value="Employee"
                                    checked={formData.deductorTypeSection === 'Employee'}
                                    onChange={(e) => handleInputChange('deductorTypeSection', e.target.value)}
                                    className="mr-2 text-blue-600"
                                />
                                Employee
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="deductorTypeSection"
                                    value="Non-Employee"
                                    checked={formData.deductorTypeSection === 'Non-Employee'}
                                    onChange={(e) => handleInputChange('deductorTypeSection', e.target.value)}
                                    className="mr-2 text-blue-600"
                                />
                                Non-Employee
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {formData.deductorTypeSection !== 'Non-Employee' ? (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Deductor's Name
                                </label>
                                <Select
                                    options={dataEmployeesOptions}
                                    value={
                                        formData.deductorUuid
                                        ? dataEmployeesOptions?.find(opt => opt.value === formData?.deductorUuid) || null
                                        : null
                                    }
                                    onChange={(selected) => handleInputChange('deductorUuid', selected?.value || '', selected?.additionalInfo || '')}
                                    placeholder="Select a Tax Deductor"
                                    className="react-select-container"
                                    classNamePrefix="react-select"
                                />
                            </div>
                        ) : (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Deductor's Name
                                </label>
                                <input
                                    type="text"
                                    value={formData.deductorName}
                                    onChange={(e) => handleInputChange('deductorName', e.target.value)}
                                    placeholder="Enter father's name"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Deductor's ID Number
                            </label>
                            <input
                                type="number"
                                value={formData.deductorIdNumber}
                                onChange={(e) => handleInputChange('deductorIdNumber', e.target.value)}
                                placeholder="Enter Deductor's ID Number"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {formData.deductorTypeSection === 'Non-Employee' && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Deductor's Designation
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.deductorDesignation}
                                        onChange={(e) => handleInputChange('deductorDesignation', e.target.value)}
                                        placeholder="Enter designation"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Deductor's ID Type
                                    </label>
                                    <Select
                                        options={[
                                            { value: "Red IC", label: "Red IC" },
                                            { value: "Green IC", label: "Green IC" },
                                            { value: "Purple IC", label: "Purple IC" },
                                            { value: "Yellow IC", label: "Yellow IC" }
                                        ]}
                                        value={formData.deductorType ? { value: formData.deductorType, label: formData.deductorType } : null}
                                        onChange={(selected) => handleInputChange('deductorType', selected?.value || '')}
                                        placeholder="Select a Tax Deductor"
                                    />
                                </div>
                            </>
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