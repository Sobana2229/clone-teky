import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const payrunStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    payrunThisMonth: null,
    payrunEmployee: null,
    payrunData: null,
    payrunDataHistory: null,

    getPayrunData: async (access_token, params, type) => {
        set({ loading: true, error: null });
        try {
            const url = type ? `/td-payroll/payrun/${type}` : '/td-payroll/payrun'
            const {data: response} = await axios.get(baseUrl + url, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
                params
            });
            switch(type) {    
                case 'history':
                    set({ payrunDataHistory: response?.data ?? null });
                    break;
                default:
                    set({ payrunThisMonth: response?.data ?? null });
                    break;
            }
        } catch (error) {
            set({ error: error?.response?.data?.message });
        } finally {
            set({ loading: false });
        }
    },

    getDetailEmployeePayrun: async (access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + `/td-payroll/payrun/detail-employee/${uuid}`, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            set({ payrunEmployee: response?.data ?? null });
            return true;
        } catch (error) {
            set({ error: error?.response?.data?.message });
        } finally {
            set({ loading: false });
        }
    },

    createDetailEmployeePayrun: async (formData, access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + `/td-payroll/payrun/detail-employee/${uuid}`, formData, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            return response?.data;
        } catch (error) {
            set({ error: error?.response?.data?.message });
        } finally {
            set({ loading: false });
        }
    },

    createPayrun: async (formData, access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const url = uuid ? `/td-payroll/payrun/${uuid}` : '/td-payroll/payrun'
            const {data: response} = await axios.post(baseUrl + url, formData, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            return response?.data;
        } catch (error) {
            set({ error: error?.response?.data?.message });
        } finally {
            set({ loading: false });
        }
    },

    deleteDetailEmployeePayrun: async (access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.delete(baseUrl + `/td-payroll/payrun/detail-employee/${uuid}`, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            return response?.data;
        } catch (error) {
            set({ error: error?.response?.data?.message });
        } finally {
            set({ loading: false });
        }
    },

    getPayrun: async (access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/payrun", {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },         
            });
            set({ payrunData: response?.data ?? null });
        } catch (error) {
            set({ error: error?.response?.data?.message });
        } finally {
            set({ loading: false });
        }
    },

    clearError: () => {
        set({ loading: false, error: null });
    }
}));

export default payrunStoreManagements;