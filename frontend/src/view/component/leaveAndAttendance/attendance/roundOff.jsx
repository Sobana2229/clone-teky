function RoundOff({formData, setFormData, handleChange}) {
    return (
        <div className="space-y-3">
            <label className="flex items-start">
                <input
                    type="checkbox"
                    name="roundOff"
                    checked={formData.roundOff}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-0.5"
                />
                <div className="ml-2">
                    <span className="text-sm font-medium text-gray-700">Round-off</span>
                    <p className="text-sm text-gray-500 mt-1">Round-off lets you adjust the first check-in, last check-out and working hours based on the minutes you configure for each</p>
                </div>
            </label>

            {formData.roundOff && (
                <div className="ml-6 bg-gray-50 p-4 rounded-md space-y-4">
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-700 min-w-[200px]">Round off first check-in by up to</span>
                        <input
                            type="text"
                            name="roundOffFirstCheckIn"
                            value={formData.roundOffFirstCheckIn}
                            onChange={handleChange}
                            placeholder="minutes"
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-20"
                        />
                        <span className="text-sm text-gray-500">minutes</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-700 min-w-[200px]">Round off last check-out by up to</span>
                        <input
                            type="text"
                            name="roundOffLastCheckOut"
                            value={formData.roundOffLastCheckOut}
                            onChange={handleChange}
                            placeholder="minutes"
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-20"
                        />
                        <span className="text-sm text-gray-500">minutes</span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-700 min-w-[200px]">Round off worked hours by up to</span>
                        <input
                            type="text"
                            name="roundOffWorkedHours"
                            value={formData.roundOffWorkedHours}
                            onChange={handleChange}
                            placeholder="minutes"
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm w-20"
                        />
                        <span className="text-sm text-gray-500">minutes</span>
                    </div>
                </div>
            )}
        </div>
    );
}

export default RoundOff;