import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import configurationStoreManagements from '../../../store/tdPayroll/configuration';
import Select from "react-select";
import Modal from "react-modal";
import FormModal from '../../component/formModal';
import authStoreManagements from '../../../store/tdPayroll/auth';
import LoadingIcon from '../../component/loadingIcon';
import { toast } from "react-toastify";
import { CaretDownIcon } from '@phosphor-icons/react';

function RegisterPage() {
    const navigation = useNavigate();
    const { phoneNumberData, fetchPhoneNumberData, fetchStateData, stateData } = configurationStoreManagements();
    const { registerOtp, register, loading: authLoadinog, resendOtp } = authStoreManagements();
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
    const [modalOtp, setModalOtp] = useState(false);

    useEffect(() => {
        if (phoneNumberData?.length === 0) {
            fetchPhoneNumberData();
        }
    }, [phoneNumberData.length, fetchPhoneNumberData]);

    const handlePhoneCodeSelect = async (selectedOption) => {
        if (selectedOption) {
            setFormData(prev => ({
                ...prev,
                phoneCode: selectedOption.label,
                country: Number(selectedOption.value)
            }));
            await fetchStateData(selectedOption.value);
        } else {
            setFormData(prev => ({
                ...prev,
                phoneCode: '',
                country: ''
            }));
        }
    };

    const handleInputChange = async (e) => {
        const { name, value, type, checked } = e.target;
        if(name == "country"){
            setFormData(prev => ({
                ...prev,
                [name]: Number(value),
            }));
        }else{
            setFormData(prev => ({
                ...prev,
                [name]: type === 'checkbox' ? checked : value
            }));
        }
        name == 'country' && await fetchStateData(value);
    };

    const validateForm = (formData) => {
        const errors = {};
        if (!formData.companyName?.trim()) {
            errors.companyName = "Company name is required";
        }
        if (!formData.email?.trim()) {
            errors.email = "Please enter your email";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = "Please enter a valid email";
        }
        if (!formData.phoneNumber?.trim()) {
            errors.phoneNumber = "Please enter your phone number";
        }
        if (!formData.phoneCode?.trim()) {
            errors.phoneCode = "Please select phone code";
        }
        if (!formData.password?.trim()) {
            errors.password = "Please enter your password";
        } else if (formData.password.length < 8) {
            errors.password = "Password must contain at least 8 characters";
        } else {
            if (!/[a-z]/.test(formData.password)) {
                errors.password = "Password must contain at least one lowercase letter";
            }
            else if (!/[A-Z]/.test(formData.password)) {
                errors.password = "Password must contain at least one uppercase letter";
            }
            else if (!/\d/.test(formData.password)) {
                errors.password = "Password must contain at least one number";
            }
            else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
                errors.password = "Password must contain at least one special character";
            }
        }
        if (!formData.country) {
            errors.country = "Please select your country";
        }
        if (!formData.state) {
            errors.state = "Please select your state";
        }
        if (!formData.agreedToTerms) {
            errors.agreedToTerms = "Please agree to terms and conditions";
        }
        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    };

    const handleSendOtp = async () => {
        const validation = validateForm(formData);    
        if (!validation.isValid) {
            const firstError = Object.values(validation.errors)[0];
            toast.error(firstError, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            });
            return;
        }

        const response = await registerOtp(formData);
        if(response){
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
           
            setModalOtp(true);
        }
    };

    const handleRegister = async (otp) => {
        formData.otp = otp;
        formData.type = "user";
        formData.state = Number(formData.state);
        const response = await register(formData);
        if(response){
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
            setModalOtp(false);
            setFormData({
                companyName: '',
                email: '',
                phoneNumber: '',
                phoneCode: '',
                password: '',
                country: '',
                state: '',
                agreedToTerms: false
            });
            navigation("/register-organization");
        }
    };

    const handleResendOtp = async () => {
        const response = await resendOtp(formData);
        if(response){
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
        }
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
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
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
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        />
                    </div>

                    {/* Phone */}
                    <div className="flex">
                        <Select
                            options={phoneNumberData}
                            onChange={handlePhoneCodeSelect}
                            className='w-28 focus:ring-2 focus:ring-blue-500'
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
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        />
                    </div>

                    {/* Country and State */}
                    <div className="w-full flex gap-2">
                        <div className="relative">
                            <select 
                                name="country"
                                value={formData.country}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                style={{ textOverflow: 'ellipsis' }}
                            >
                                <option value="" disabled hidden>Select Country</option>
                                {phoneNumberData?.map((country) => (
                                    <option key={country?.value} value={country?.value}>
                                        {country?.name}
                                    </option>
                                ))}
                            </select>
                            <CaretDownIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
                        
                        <div className="relative">
                            <select
                                name="state"
                                value={formData.state}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg appearance-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                style={{ textOverflow: 'ellipsis' }}
                            >
                                <option value="" disabled hidden>Select District</option>
                                {stateData?.map((state) => (
                                    <option key={state?.id} value={state?.id}>
                                        {state?.name}
                                    </option>
                                ))}
                            </select>
                            <CaretDownIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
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
                            className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        />
                        <div className="text-sm text-gray-600">
                            I agree to the{' '}
                            <a href="#" className="text-blue-500 hover:underline">
                                Terms of Service
                            </a>{' '}
                            and{' '}
                            <a href="#" className="text-blue-500 hover:underline">
                                Privacy Policy
                            </a>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        onClick={handleSendOtp}
                        disabled={authLoadinog}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg flex items-center justify-center font-semibold transition duration-200"
                    >
                        {authLoadinog ? (
                                <div className="h-6 w-6 flex items-center justify-center"> 
                                    <LoadingIcon color="white" /> 
                                </div> 
                            ) : (
                                "SIGN UP NOW"
                            )
                        } 
                    </button>
                </div>

                {/* Sign up using alternatives */}
                <div className="w-full flex items-center justify-center">
                    <Link to="/login" className="mt-6 text-center text-sm text-gray-600">
                        or signin here
                    </Link>
                </div>
            </div>

            <Modal
                isOpen={modalOtp}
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
                },
                }}
            >
                <FormModal 
                    message={"OTP"} 
                    setShowModal={setModalOtp} 
                    submit={handleRegister} 
                    isLoading={authLoadinog} 
                    isResendOtp={true} 
                    resendOtp={handleResendOtp} 
                    formFor={"otp"} 
                />
            </Modal>
        </div>
    );
}

export default RegisterPage;