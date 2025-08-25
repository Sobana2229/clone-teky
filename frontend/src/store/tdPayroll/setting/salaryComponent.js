import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const salaryComponentStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    listEarning: null,

    createSalaryComponent: async (formData, access_token, type) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + "/td-payroll/salary-component/" + type, formData, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            return response?.data;
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    fetchSalaryComponent: async (access_token, type) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/salary-component/" + type, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            set({ listEarning: response?.data ?? null });
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    // updatePaySchedule: async (formData, access_token) => {
    //     set({ loading: true, error: null });
    //     try {
    //         const {data: response} = await axios.put(baseUrl + "/td-payroll/pay-schedule", formData, {
    //             headers: {
    //                 Authorization: `Bearer ${access_token}`
    //             },
    //         });
    //         return response?.data;
    //     } catch (error) {
    //         set({ error: error?.response?.data?.message || error.message });
    //     } finally {
    //         set({ loading: false });
    //     }
    // },

    clearError: () => {
        set({ loading: false, error: null });
    }
}));

export default salaryComponentStoreManagements;
