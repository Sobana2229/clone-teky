import { useState } from "react";
import authStoreManagements from "../../../store/tdPayroll/auth";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function LoginPages() {
    const navigate = useNavigate();
    const { login } = authStoreManagements();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        remember: false
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async () => {
        const response = await login(formData)
        if(response){
            toast.success(response, {
                autoClose: 3000,
                closeButton: false,
                hideProgressBar: true,
                position: "top-center",
                theme: "colored"
            })
            navigate("/")
        }
    };

    return (
        <div className="w-full h-screen bg-gray-100 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md space-y-5">
                <h2 className="text-2xl font-bold text-center text-gray-800">
                    Login
                </h2>
                
                <div className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Masukkan email"
                        />
                    </div>
                    
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Masukkan password"
                        />
                    </div>
                    
                    <button
                        onClick={handleSubmit}
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200"
                    >
                        Login
                    </button>
                </div>

                <div className="w-full flex items-center justify-center">
                    <Link to="/register" className="underline">Register</Link>
                </div>
            </div>
        </div>
    );
}

export default LoginPages;