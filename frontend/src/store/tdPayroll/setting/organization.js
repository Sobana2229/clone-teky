import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const organizationStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    designationList: [],
    departementList: [],
    workLocationList: [],
    designationOptions: [],
    natureOfBusinessOptions: [],
    bankNameOptions: [],
    departementOptions: [],
    workLocationOptions: [],
    countryOptions: [],
    isEnabledWebPortal: false,
    isEnabledSelfInput: false,
    organizationDetail: null,
    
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

    fetchoOganizationDetail: async (access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/organization", {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });            
            set({ organizationDetail: response?.data || null });
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    updateOganizationDetail: async (formData, access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.put(baseUrl + "/td-payroll/organization", formData, {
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
    
    fetchOrganizationSetting: async (type, access_token, isSetting=false, uuid) => {
        set({ loading: true, error: null });
        try {
            const url = isSetting
                ? `/td-payroll/organization/setting/${type}`
                : `/td-payroll/organization/${type}${uuid ? `/${uuid}` : ""}`;
            const {data: response} = await axios.get(baseUrl + url, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            if(uuid) return response?.data;
            switch(type) {
                case 'employee-portal':
                    set({ isEnabledWebPortal: response?.data?.isEnable || false });
                    break;
                case 'self-input':
                    set({ isEnabledSelfInput: response?.data?.isEnable || false });
                    break;
            }
            if(!isSetting){
                switch(type) {    
                    case 'designation':
                        const designationData = [
                            ...response?.data,
                            { value: 'create-new-data', label: 'New Designation' }
                        ];
                        set({ designationOptions: designationData || [] });
                        break;
                    case 'departement':
                        const departementData = [
                            ...response?.data,
                            { value: 'create-new-data', label: 'New Departement' }
                        ];
                        set({ departementOptions: departementData || [] });
                        break;
                    case 'work-location':
                        const workLocationData = [
                            ...response?.data,
                            { value: 'create-new-data', label: 'New Work Location' }
                        ];
                        set({ workLocationOptions: workLocationData || [] });
                        break;
                    case 'country':
                        set({ countryOptions: [response?.data] || [] });
                        break;
                    case "nature-of-business":
                        const natureOfBusinessData = [
                            ...response?.data,
                            { value: 'create-new-data', label: 'New Work Location' }
                        ];
                        set({ natureOfBusinessOptions: natureOfBusinessData || [] });
                        break;
                    case "bank-name":
                        const bankNameData = [
                            ...response?.data,
                            { value: 'create-new-data', label: 'New Work Location' }
                        ];
                        set({ bankNameOptions: bankNameData || [] });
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
                        set({ workLocationList: response?.data || [] });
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

    updateOrganizationSetting: async (formData, type, access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.put(baseUrl + `/td-payroll/organization/${type}${uuid ? `/${uuid}` : ""}`, formData, {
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

    deleteOrganizationSetting: async (type, access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.delete(baseUrl + `/td-payroll/organization/${type}${uuid ? `/${uuid}` : ""}`, {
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

    uploadFileOrganization: async (formData, access_token, type) => {
        set({ loading: true, error: null });
        try {
            const { data: response } = await axios.post(
                baseUrl + `/td-payroll/organization/upload-file/${type}`, 
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${access_token}`,
                        'Content-Type': 'multipart/form-data'
                    },
                }
            );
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
