import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const employeePortalStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    dataReimbursementEmployee: null,
    dataReimbursementEmployeeList: null,
    
    getReimbursementEmployee: async (access_token, type) => {
        set({ loading: true, error: null });
        try {
            const url = `/td-payroll/employee-portal/${type}`
            const {data: response} = await axios.get(baseUrl + url, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            switch (type) {
                case 'reimbursement':
                        set({ dataReimbursementEmployee: response?.data || [] });
                    break;
                case 'reimbursementList':
                        set({ dataReimbursementEmployeeList: response?.data || [] });
                    break
                default:
                    break;
            }
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    getOneReimbursementEmployee: async (access_token, type, uuid) => {
        set({ loading: true, error: null });
        try {
            const url = `/td-payroll/employee-portal/${type}/${uuid}`
            const {data: response} = await axios.get(baseUrl + url, {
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

    createReimbursementEmployee: async (access_token, formData, type) => {
        set({ loading: true, error: null });
        try {
            const url = `/td-payroll/employee-portal/${type}`
            const {data: response} = await axios.post(baseUrl + url, formData, {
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

    modifyReimbursementEmployee: async (access_token, type, uuid, formData={}) => {
        set({ loading: true, error: null });
        try {
            let url = `/td-payroll/employee-portal/${type}`
            if(uuid){
                url = `/td-payroll/employee-portal/${type}/${uuid}`
            }else{
                url = `/td-payroll/employee-portal/${type}`
            }
            const {data: response} = await axios.put(baseUrl + url, formData, {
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

    clearError: () => {
        set({ loading: false, error: null });
    }
}));

export default employeePortalStoreManagements;