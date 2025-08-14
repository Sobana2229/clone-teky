import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const organizationStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    designationList: [],
    departementList: [],
    workLocation: [],
    isEnabled: false,
    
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
    
    fetchOrganizationSetting: async (type, access_token, isSetting=false) => {
        set({ loading: true, error: null });
        try {
            const url = isSetting ? "/td-payroll/organization/setting/"+ type : "/td-payroll/organization/"+ type;
            const {data: response} = await axios.get(baseUrl + url, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            set({ isEnabled: response?.data?.isEnable || false });
            set({ designationList: response?.data || [] });
            set({ departementList: response?.data || [] });
            set({ workLocation: response?.data || [] });
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },
    
    createOrganizationSetting: async (formData, type, access_token) => {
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
