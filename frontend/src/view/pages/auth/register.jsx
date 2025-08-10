import React, { useEffect, useState } from 'react';
import { Link } from "react-router-dom";
import configurationStoreManagements from '../../../store/tdPayroll/configuration';
import Select from "react-select";

function RegisterPage() {
    const { phoneNumberData, fetchPhoneNumberData, fetchStateData, stateData } = configurationStoreManagements();
    const [formData, setFormData] = useState({
        companyName: '',
        email: '',
        phoneNumber: '',
        phoneCode: '',
        password: '',
        country: '',
        state: '',
        agreedToTerms: false
    });

    // Fetch country list saat pertama kali load
    useEffect(() => {
        if (phoneNumberData.length === 0) {
            fetchPhoneNumberData();
        }
    }, [phoneNumberData.length, fetchPhoneNumberData]);

    // Handle ketika phone code dipilih
    const handlePhoneCodeSelect = async (selectedOption) => {
        if (selectedOption) {
            setFormData(prev => ({
                ...prev,
                phoneCode: selectedOption.label, // contoh: "+93"
                country: selectedOption.value     // contoh: "Afghanistan"
            }));
            await fetchStateData(selectedOption.value);
        } else {
            // Kalau user clear selection
            setFormData(prev => ({
                ...prev,
                phoneCode: '',
                country: ''
            }));
        }
    };

    // Handle input biasa
    const handleInputChange = async (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        name == 'country' && await fetchStateData(value);
    };

    const handleSubmit = () => {
        console.log('Form Data:', formData);
        // Tambahkan logic submit ke API di sini
    };

    return (
        <div className="w-full h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                    Let's get started
                </h2>
                
                <div className="space-y-4">
                    {/* Company Name */}
                    <div>
                        <input
                            type="text"
                            name="companyName"
                            placeholder="Company name"
                            value={formData.companyName}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                        />
                    </div>

                    {/* Phone */}
                    <div className="flex">
                        <Select
                            options={phoneNumberData}
                            onChange={handlePhoneCodeSelect}
                            className='w-28 focus:ring-2 focus:ring-red-500'
                            classNames={{
                                control: () =>
                                    "!rounded-none !rounded-l-lg !border !border-gray-300 !bg-gray-50 !shadow-none !h-full",
                                valueContainer: () => "!px-2 !py-2",
                                indicatorsContainer: () => "!px-1",
                                }
                            }
                            styles={{
                                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                            }}
                        />

                        <input
                            type="number"
                            name="phoneNumber"
                            placeholder="Phone number"
                            value={formData.phoneNumber}
                            onChange={handleInputChange}
                            className="flex-1 px-4 py-3 border border-gray-300 rounded-r-lg outline-none"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                        />
                    </div>

                    {/* Country and State */}
                    <div className="w-full flex gap-2">
                        <select 
                            name="country"
                            value={formData.country}
                            onChange={handleInputChange}
                            className="w-1/2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                        >
                            <option value="">Select Country</option>
                            {phoneNumberData?.map((country) => (
                                <option key={country?.id} value={country?.value}>
                                    {country?.name}
                                </option>
                            ))}
                        </select>
                        
                        <select
                            name="state"
                            value={formData.state}
                            onChange={handleInputChange}
                            className="w-1/2 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                        >
                            <option value="">Select State</option>
                            {stateData?.map((state) => (
                                <option key={state?.id} value={state?.name}>
                                    {state?.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Data Center Info */}
                    <div className="text-sm text-gray-600">
                        Your data will be <strong>Brunei</strong> data center.
                    </div>

                    {/* Terms Agreement */}
                    <div className="flex items-start space-x-2">
                        <input
                            type="checkbox"
                            name="agreedToTerms"
                            checked={formData.agreedToTerms}
                            onChange={handleInputChange}
                            className="mt-1 w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                        />
                        <div className="text-sm text-gray-600">
                            I agree to the{' '}
                            <a href="#" className="text-red-500 hover:underline">
                                Terms of Service
                            </a>{' '}
                            and{' '}
                            <a href="#" className="text-red-500 hover:underline">
                                Privacy Policy
                            </a>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        onClick={handleSubmit}
                        className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition duration-200"
                    >
                        SIGN UP NOW
                    </button>
                </div>

                {/* Sign up using alternatives */}
                <div className="w-full flex items-center justify-center">
                    <Link to="/login" className="mt-6 text-center text-sm text-gray-600">
                        or signin here
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;