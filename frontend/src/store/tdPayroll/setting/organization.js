import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const organizationStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    designationList: [],
    departementList: [],
    workLocation: [],
    
    organizationRegister: async (formData, access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + "/td-payroll/organization", formData, {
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

    fetchSturctureOrganization: async (access_token) => {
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

    fetchWorkLocation: async (access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/organization/work-location", {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            const workLocationData = [
                ...response?.data,
                { value: 'new-location', label: 'New Work Location' }
            ];
            set({ workLocation: workLocationData || [] });
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },
    
    creatWorkLocation: async (formData, access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + "/td-payroll/organization/work-location", formData, {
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
    
    createSturctureOrganization: async (formData, type, access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + "/td-payroll/organization/" + type, formData, {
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

export default organizationStoreManagements;
