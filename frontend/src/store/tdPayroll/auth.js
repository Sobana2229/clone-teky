import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const authStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    user: null,

    login: async (formData) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + "/td-payroll/auths", formData);
            console.log(response?.data?.accessToken);
            localStorage.setItem("accessToken", response?.data?.accessToken);
            return "success login";
        } catch (error) {
            console.log(error);
            
            set({ error: error?.response?.data?.data?.message });
        } finally {
            set({ loading: false });
        }
    },
    
    fetchMe: async (body) => {
        
    },

    clearError: () => {
        set({ loading: false, error: null });
    }
}));

export default authStoreManagements;
