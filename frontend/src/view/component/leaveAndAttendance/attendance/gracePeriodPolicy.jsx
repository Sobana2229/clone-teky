function GracePeriodPolicy({formData, setFormData, handleToggleChange}) {
    return (
        <div className="border-t pt-6">
            <div className="space-y-4">
                <div>
                <h3 className="text-lg font-medium text-gray-900">Grace period policy</h3>
                <p className="text-sm text-gray-600 mt-2">A grace period policy lets you set rules and define the number of deviations allowed for an employee to come in late, stay at work for less time, and leave early from work</p>
                </div>
                
                <div className="flex items-center space-x-3">
                <button
                    type="button"
                    onClick={() => handleToggleChange('gracePeriodPolicy')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    formData.gracePeriodPolicy ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                >
                    <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        formData.gracePeriodPolicy ? 'translate-x-6' : 'translate-x-1'
                    }`}
                    />
                </button>
                <span className="text-sm font-medium text-gray-700">Grace period policy</span>
                </div>
            </div>
        </div>
    );
}

export default GracePeriodPolicy;