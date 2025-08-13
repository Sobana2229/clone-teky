import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const employeeStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    dataEmployees: [],
    
    fetchEmployeeList: async (access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/organization/structure", {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            const designationData = [
                ...response?.data?.designation,
                { value: 'new-location', label: 'New Designation' }
            ];
            const departementData = [
                ...response?.data?.departement,
                { value: 'new-location', label: 'New Departement' }
            ];
            set({ designationList: designationData || [] });
            set({ departementList: departementData || [] });
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    creatEmployee: async (formData, access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + "/td-payroll/auths/employee/create", formData, {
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

export default employeeStoreManagements;
