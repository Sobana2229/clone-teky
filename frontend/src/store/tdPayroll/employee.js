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
    dataHouseRentAllowanceComponent: null,
    dataDearnessAllowanceComponent: null,
    dataConveyanceAllowanceComponent: null,
    dataChildrenEducationAllowanceComponent: null,
    dataHostelExpenditureAllowanceComponent: null,
    dataTransportAllowanceComponent: null,
    dataHelperAllowanceComponent: null,
    dataTravellingAllowanceComponent: null,
    dataUniformAllowanceComponent: null,
    dataDailyAllowanceComponent: null,
    dataCityCompensatoryAllowanceComponent: null,
    dataOvertimeAllowanceComponent: null,
    dataTelephoneAllowanceComponent: null,
    dataFixedMedicalAllowanceComponent: null,
    dataCommissionComponent: null,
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
            set({ dataEmployeeSalaryDetail: response?.data ?? null });
            
            const comps = response?.data?.SalaryDetailComponents ?? [];
            const isType = (i, t) => (i?.type ?? '').trim().toLowerCase() === t;
            const orNull = arr => (Array.isArray(arr) && arr.length ? arr : null);
            const basic = comps.find(i => isType(i, 'basic')) ?? null;
            set({ dataBasicSalaryComponent: basic });

            const customAllowance = comps.filter(i => isType(i, 'custom allowance'));
            set({ dataCustomAllowanceSalaryComponent: orNull(customAllowance) });

            const bonus = comps.filter(i => isType(i, 'bonus'));
            set({ dataBonusComponent: orNull(bonus) });

            // dataCommissionComponent
            const commissionAllowance = comps.filter(i => isType(i, 'commission'));
            set({ dataCommissionComponent: commissionAllowance });

            const houseRentAllowance = comps.find(i => isType(i, 'house rent allowance'));     
            set({ dataHouseRentAllowanceComponent: houseRentAllowance });

            // dataDearnessAllowanceComponent
            const dearnessAllowance = comps.find(i => isType(i, 'dearness allowance'));
            set({ dataDearnessAllowanceComponent: dearnessAllowance });

            // dataConveyanceAllowanceComponent
            const conveyanceAllowance = comps.find(i => isType(i, 'conveyance allowance'));
            set({ dataConveyanceAllowanceComponent: conveyanceAllowance });

            // dataChildrenEducationAllowanceComponent
            const childrenEducationAllowance = comps.find(i => isType(i, 'children education allowance'));
            set({ dataChildrenEducationAllowanceComponent: childrenEducationAllowance });

            // dataHostelExpenditureAllowanceComponent
            const hostelExpenditureAllowance = comps.find(i => isType(i, 'hostel expenditure allowance'));
            set({ dataHostelExpenditureAllowanceComponent: hostelExpenditureAllowance });

            // dataTransportAllowanceComponent
            const transportAllowance = comps.find(i => isType(i, 'transport allowance'));
            set({ dataTransportAllowanceComponent: transportAllowance });

            // dataHelperAllowanceComponent
            const helperAllowance = comps.find(i => isType(i, 'helper allowance'));
            set({ dataHelperAllowanceComponent: helperAllowance });

            // dataTravellingAllowanceComponent
            const travellingAllowance = comps.find(i => isType(i, 'travelling allowance'));
            set({ dataTravellingAllowanceComponent: travellingAllowance });

            // dataUniformAllowanceComponent
            const uniformAllowance = comps.find(i => isType(i, 'uniform allowance'));
            set({ dataUniformAllowanceComponent: uniformAllowance });

            // dataDailyAllowanceComponent
            const dailyAllowance = comps.find(i => isType(i, 'daily allowance'));
            set({ dataDailyAllowanceComponent: dailyAllowance });

            // dataCityCompensatoryAllowanceComponent
            const cityCompensatoryAllowance = comps.find(i => isType(i, 'city compensatory allowance'));
            set({ dataCityCompensatoryAllowanceComponent: cityCompensatoryAllowance });

            // dataOvertimeAllowanceComponent
            const overtimeAllowance = comps.find(i => isType(i, 'overtime allowance'));
            set({ dataOvertimeAllowanceComponent: overtimeAllowance });

            // dataTelephoneAllowanceComponent
            const telephoneAllowance = comps.find(i => isType(i, 'telephone allowance'));
            set({ dataTelephoneAllowanceComponent: telephoneAllowance });

            // dataFixedMedicalAllowanceComponent
            const fixedMedicalAllowance = comps.find(i => isType(i, 'fixed medical allowance'));
            set({ dataFixedMedicalAllowanceComponent: fixedMedicalAllowance });

            const reimbursement = comps.filter(i => isType(i, 'reimbursements'));
            set({ dataReimbursementComponent: orNull(reimbursement) });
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