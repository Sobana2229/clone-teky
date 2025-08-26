function FormBasicEarning({formData, setFormData, handleInputChange}) {
    const handleSpkChange = (e) => {
        const { checked } = e.target;
        setFormData(prev => ({
            ...prev,
            considerSpk: checked,
            spkContribution: checked ? 'Always' : 'Only when PF Wage is less than $ 15,000'
        }));
    };
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Main Fields */}
            <div className="space-y-4">
                {/* Earning Name */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Earning Name <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="earningName"
                        value={formData.earningName}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                    />
                </div>

                {/* Name in Payslip */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Name in Payslip <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        name="nameInPayslip"
                        value={formData.nameInPayslip}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                    />
                </div>

                {/* Calculation Type */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Calculation Type <span className="text-red-500">*</span>
                    </label>
                    <div className="space-y-2">
                        <div className="flex items-center">
                            <input
                                type="radio"
                                id="flatAmount"
                                name="calculationType"
                                value="Flat Amount"
                                checked={formData.calculationType === 'Flat Amount'}
                                onChange={handleInputChange}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <label htmlFor="flatAmount" className="ml-2 text-sm text-gray-700">
                                Flat Amount
                            </label>
                        </div>
                        <div className="flex items-center">
                            <input
                                type="radio"
                                id="percentageOfCTC"
                                name="calculationType"
                                value="Percentage of CTC"
                                checked={formData.calculationType === 'Percentage of CTC'}
                                onChange={handleInputChange}
                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <label htmlFor="percentageOfCTC" className="ml-2 text-sm text-gray-700">
                                Percentage of CTC
                            </label>
                        </div>
                    </div>
                </div>

                {/* Enter Amount / Percentage */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        {formData.calculationType === "Flat Amount" ? "Enter Amount" : "Enter Percentage"}
                    </label>
                    
                    {formData.calculationType === "Flat Amount" ? (
                        <div className="relative">
                            <span className="absolute left-3 top-2 text-gray-500">$</span>
                        <input
                            type="number"
                            name="amount"
                            value={formData.amount}
                            onChange={handleInputChange}
                            className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            min="0"
                        />
                        </div>
                    ) : (
                        <div className="relative">
                        <input
                            type="number"
                            name="amount"
                            value={formData.amount}
                            onChange={handleInputChange}
                            className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            min="0"
                            max="100"
                        />
                        <span className="absolute right-3 top-2 text-gray-500">%</span>
                        </div>
                    )}
                </div>

                {/* Mark as Active */}
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id="isActive"
                        name="isActive"
                        checked={formData.isActive}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                        Mark this as Active
                    </label>
                </div>
            </div>

            {/* Right Column - Other Configurations */}
            <div className="space-y-4 border-s ps-5">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Other Configurations</h3>
                
                {/* Make this earning a part of employee's salary structure */}
                <div className="flex items-start space-x-3">
                    <input
                        type="checkbox"
                        id="isSalaryStructure"
                        name="isSalaryStructure"
                        disabled
                        checked={formData.isSalaryStructure}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
                    />
                    <label htmlFor="isSalaryStructure" className="text-sm text-gray-700">
                        Make this earning a part of the employee's salary structure
                    </label>
                </div>

                {/* Taxable earning */}
                <div className="flex items-start space-x-3">
                    <input
                        type="checkbox"
                        id="isTaxable"
                        name="isTaxable"
                        disabled
                        checked={formData.isTaxable}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
                    />
                    <div>
                        <label htmlFor="isTaxable" className="text-sm text-gray-700">
                            This is a taxable earning
                        </label>
                        <p className="text-xs text-gray-500 mt-1">
                            The income tax amount will be divided equally and deducted every month across the financial year.
                        </p>
                    </div>
                </div>

                {/* Calculate on pro-rata basis */}
                <div className="flex items-start space-x-3">
                    <input
                        type="checkbox"
                        id="isProRataBasis"
                        name="isProRataBasis"
                        disabled
                        checked={formData.isProRataBasis}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
                    />
                    <div>
                        <label htmlFor="isProRataBasis" className="text-sm text-gray-700">
                            Calculate on pro-rata basis
                        </label>
                        <p className="text-xs text-gray-500 mt-1">
                            Pay will be adjusted based on employee working days.
                        </p>
                    </div>
                </div>

                {/* Consider for SPK Contribution */}
                <div className="flex items-start space-x-3">
                    <input
                        type="checkbox"
                        id="considerSpk"
                        name="considerSpk"
                        disabled
                        checked={formData.considerSpk}
                        onChange={handleSpkChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
                    />
                    <div>
                        <label htmlFor="considerSpk" className="text-sm text-gray-700">
                            Consider for SPK Contribution
                        </label>
                        <div className="mt-2 space-y-1">
                            <div className="flex items-center">
                                <input
                                    type="radio"
                                    id="spkAlways"
                                    name="spkContribution"
                                    value="Always"
                                    disabled
                                    checked={formData.spkContribution === 'Always'}
                                    onChange={handleInputChange}
                                    className="w-3 h-3 text-blue-600 border-gray-300 focus:ring-blue-500"
                                />
                                <label htmlFor="spkAlways" className="ml-2 text-xs text-gray-600">
                                    Always
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Show this component in payslip */}
                <div className="flex items-start space-x-3">
                    <input
                        type="checkbox"
                        id="showInPayslip"
                        name="showInPayslip"
                        disabled
                        checked={formData.showInPayslip}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
                    />
                    <label htmlFor="showInPayslip" className="text-sm text-gray-700">
                        Show this component in payslip
                    </label>
                </div>
            </div>
        </div>
    );
}

export default FormBasicEarning;