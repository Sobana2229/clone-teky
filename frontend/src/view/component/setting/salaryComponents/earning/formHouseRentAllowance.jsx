function FormHouseRentAllowance({formData, setFormData, handleInputChange}) {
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

                {/* Enter Amount / Percentage */}
                {!formData.isFBPComponent ? (
                    <>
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
                                        id="percentageOfBasic"
                                        name="calculationType"
                                        value="Percentage of Basic"
                                        checked={formData.calculationType === 'Percentage of Basic'}
                                        onChange={handleInputChange}
                                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                                    />
                                    <label htmlFor="percentageOfBasic" className="ml-2 text-sm text-gray-700">
                                        Percentage of Basic
                                    </label>
                                </div>
                            </div>
                        </div>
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
                    </>
                ) : (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Enter Maximum Amount <span className="text-red-500">*</span>
                        </label>
                        <div className="flex items-center space-x-2">
                            <div className="relative flex-1">
                                <span className="absolute left-3 top-2 text-gray-500">$</span>
                                <input
                                    type="number"
                                    name="maxAmount"
                                    value={formData.maxAmount || ''}
                                    onChange={handleInputChange}
                                    className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    min="0"
                                    placeholder="123"
                                />
                            </div>
                            <span className="text-sm text-gray-500">per month</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Note: Employees will not be able to edit this amount in their FBP declarations once it is selected.
                        </p>
                    </div>
                )}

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
                        checked={formData.isSalaryStructure}
                        onChange={handleInputChange}
                        disabled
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
                        checked={formData.isTaxable}
                        onChange={handleInputChange}
                        disabled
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

                 {/* Include this as a Flexible Benefit Plan component */}
                <div className="flex items-start space-x-3">
                    <input
                        type="checkbox"
                        id="isFBPComponent"
                        name="isFBPComponent"
                        checked={formData.isFBPComponent || false}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
                    />
                    <div>
                        <label htmlFor="isFBPComponent" className="text-sm text-gray-700">
                            Include this as a Flexible Benefit Plan component
                        </label>
                        <p className="text-xs text-gray-500 mt-1">
                            FBP allows your employees to personalise their salary structure by choosing how much they want to receive under each FBP component.
                        </p>
                    </div>
                </div>

                {formData.isFBPComponent && (
                    <>
                        {/* Restrict employee from overriding the FBP amount */}
                        <div className="flex items-start space-x-3 ms-10">
                            <input
                                type="checkbox"
                                id="restrictFBPOverride"
                                name="restrictFBPOverride"
                                checked={formData.restrictFBPOverride || false}
                                onChange={handleInputChange}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
                            />
                            <label htmlFor="restrictFBPOverride" className="text-sm text-gray-700">
                                Restrict employee from overriding the FBP amount
                            </label>
                        </div>
                    </>
                )}
                
                {/* Show this component in payslip */}
                <div className="flex items-start space-x-3">
                    <input
                        type="checkbox"
                        id="showInPayslip"
                        name="showInPayslip"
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

export default FormHouseRentAllowance;