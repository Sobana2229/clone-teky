import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const employeeStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    dataEmployees: [],
    totalPage: null,
    dataEmployeePersonalDetail: null,
    dataEmployeeSalaryDetail: null,
    dataBasicSalaryComponent: null,
    dataCustomAllowanceSalaryComponent: null,
    dataBonusComponent: null,
    dataReimbursementComponent: null,
    dataEmployeesOptions: null,
    lastestEmployeeAttendance: null,
    employeeShiftData: [],
    employeeWorkShift: [],
    
    fetchEmployeeList: async (access_token, params) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/employee", {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
                params,
            });
            set({ totalPage: response?.data?.totalPage || [] });
            set({ dataEmployees: response?.data?.list || [] });
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    creatEmployee: async (formData, access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + "/td-payroll/employee/create", formData, {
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

    createEmployeeAttendance: async (formData, access_token, type) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + "/td-payroll/employee/attendance/" + type, formData, {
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

    assignEmployeeShift: async (formData, access_token, type, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.post(baseUrl + `/td-payroll/employee/${type}/${uuid}`, formData, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            return response?.data || null;
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    getEmployeeOverview: async (access_token, type, uuid) => {
        set({ loading: true, error: null });
        try {
            let url;
            if(uuid){
                url =`/td-payroll/employee/${type}/${uuid}`
            }else{
                url =`/td-payroll/employee/${type}`
            }
            const {data: response} = await axios.get(baseUrl + url, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            switch(type) {
                case 'attendance':
                    set({ lastestEmployeeAttendance: response?.data || null });
                    break;
                case 'shift':
                    set({ employeeShiftData: response?.data?.availableShifts || [] });
                    break;
                case 'employeeOptions':
                    set({ dataEmployeesOptions: response?.data || null });
                    break;
                default:
                    return [];
            }
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    updateEmployee: async (formData, access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.put(baseUrl + "/td-payroll/employee/personal-detail/" + uuid, formData, {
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

    updateSalaryDetailEmployee: async (formData, access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.put(baseUrl + "/td-payroll/employee/salary-detail/" + uuid, formData, {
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

    getSalaryDetailEmployee: async (access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/employee/salary-detail/" + uuid, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            
            set({ dataEmployeeSalaryDetail: response?.data || null });
            const basic = response?.data?.SalaryDetailComponents?.find((item) => item?.type === "Basic");
            set({ dataBasicSalaryComponent: basic || null });
            const customAllowance = response?.data?.SalaryDetailComponents?.filter((item) => item?.type === "Custom Allowance");
            set({ dataCustomAllowanceSalaryComponent: customAllowance || null });
            const bonus = response?.data?.SalaryDetailComponents?.filter((item) => item?.type === "Bonus");
            set({ dataBonusComponent: bonus || null });
            const reimbursement = response?.data?.SalaryDetailComponents?.filter((item) => item?.type === "Reimbursements");
            set({ dataReimbursementComponent: reimbursement || null });
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    fetchEmployeePersonalDetail: async (access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/employee/personal-detail/" + uuid, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            set({ dataEmployeePersonalDetail: response?.data || null });
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    fetchEmployeeWorkShift: async (access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/employee/work-shift/" + uuid, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            set({ employeeWorkShift: response?.data || null });
        } catch (error) {
            set({ error: error?.response?.data?.message || error.message });
        } finally {
            set({ loading: false });
        }
    },

    checkValidationToken: async (access_token) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/invitation-validation-employee", {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            return response;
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