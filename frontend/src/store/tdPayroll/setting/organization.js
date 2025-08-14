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

            if(!isSetting){
                switch(type) {    
                    case 'designation':
                        const designationData = [
                            ...response?.data,
                            { value: 'create-new-data', label: 'New Designation' }
                        ];
                        set({ designationList: designationData || [] });
                        break;
                    case 'departement':
                        const departementData = [
                            ...response?.data,
                            { value: 'create-new-data', label: 'New Departement' }
                        ];
                        set({ departementList: departementData || [] });
                        break;
                    case 'work-location':
                        const workLocationData = [
                            ...response?.data,
                            { value: 'create-new-data', label: 'New Work Location' }
                        ];
                        set({ workLocation: workLocationData || [] });
                        break;
                    default:
                        break;
                }
            } else {
                switch(type) {
                    case 'designation':
                        set({ designationList: response?.data || [] });
                        break;
                    case 'departement':
                        set({ departementList: response?.data || [] });
                        break;
                    case 'work-location':
                        set({ workLocation: response?.data || [] });
                        break;
                    case 'employee-portal':
                        break;
                    default:
                        break;
                }
            }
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
