import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const employeeStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    dataEmployees: [],
    dataEmployeeAll: [],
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
    dataProjectAllowanceComponent: null,
    dataFoodAllowanceComponent: null,
    dataHolidayAllowanceComponent: null,
    dataEntertainmentAllowanceComponent: null,
    dataFoodCouponComponent: null,
    dataResearchAllowanceComponent: null,
    dataBooksAndPeriodicalsAllowanceComponent: null,
    dataFuelAllowanceComponent: null,
    dataDriverAllowanceComponent: null,
    dataLeaveTravelAllowanceComponent: null,
    dataVehicleMaintenanceAllowanceComponent: null,
    dataTelephoneAndInternetAllowanceComponent: null,
    dataShiftAllowanceComponent: null,
    dataCommissionComponent: null,
    dataGiftCouponsComponent: null,
    dataReimbursementComponent: null,
    dataEmployeesOptions: null,
    lastestEmployeeAttendance: null,
    employeeShiftData: [],
    employeeWorkShift: [],
    tempDataNewEmployee: null,
    employeeTodayShiftData: null,
    employeeTodayBreakData: null,
    lastestEmployeeTodayBreak: null,

    resetSalaryDetailData: () => set({ 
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
        dataProjectAllowanceComponent: null,
        dataFoodAllowanceComponent: null,
        dataHolidayAllowanceComponent: null,
        dataEntertainmentAllowanceComponent: null,
        dataFoodCouponComponent: null,
        dataResearchAllowanceComponent: null,
        dataBooksAndPeriodicalsAllowanceComponent: null,
        dataFuelAllowanceComponent: null,
        dataDriverAllowanceComponent: null,
        dataLeaveTravelAllowanceComponent: null,
        dataVehicleMaintenanceAllowanceComponent: null,
        dataTelephoneAndInternetAllowanceComponent: null,
        dataShiftAllowanceComponent: null,
        dataCommissionComponent: null,
        dataGiftCouponsComponent: null,
        dataReimbursementComponent: null,
    }),
    
    resetTempData: () => set({ 
        tempDataNewEmployee: null,
        dataEmployeePersonalDetail: null,
    }),
    
    fetchEmployeeList: async (access_token, params) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/employee", {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
                params,
            });
            if(params?.all){
                set({ dataEmployeeAll: response?.data || [] });
            }else{
                set({ totalPage: response?.data?.totalPage || [] });
                set({ dataEmployees: response?.data?.list || [] });
            }
        } catch (error) {
            set({ error: error?.response?.data });
        } finally {
            set({ loading: false });
        }
    },

    findOneEmployee: async (access_token, uuid) => {
        set({ loading: true, error: null });
        try {
            const {data: response} = await axios.get(baseUrl + "/td-payroll/employee/lastest-employee/" + uuid, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            set({ tempDataNewEmployee: response?.data || null });
        } catch (error) {
            set({ error: error?.response?.data });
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
            set({ error: error?.response?.data });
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
            set({ error: error?.response?.data });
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
            set({ error: error?.response?.data });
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
                case 'break':
                    set({ lastestEmployeeTodayBreak: response?.data || null });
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
            set({ error: error?.response?.data });
        } finally {
            set({ loading: false });
        }
    },

    getEmployeeTodayData: async (access_token, type, uuid) => {
        set({ loading: true, error: null });
        try {
            const url = `/td-payroll/employee/today-data/${type}`;
            const {data: response} = await axios.get(baseUrl + url, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
              switch(type) {
                case 'break':
                    set({ employeeTodayBreakData: response?.data || null });
                    break;
                case 'shift':
                    set({ employeeTodayShiftData: response?.data || [] });
                    break;
                // case 'employeeOptions':
                //     set({ dataEmployeesOptions: response?.data || null });
                //     break;
                default:
                    return [];
            }
        } catch (error) {
            set({ error: error?.response?.data });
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
            set({ error: error?.response?.data });
        } finally {
            set({ loading: false });
        }
    },

    updateSalaryDetailEmployee: async (formData, access_token, uuid, isRevise=false) => {
        set({ loading: true, error: null });
        try {
            const url = isRevise ? `/td-payroll/employee/salary-detail-revise/${uuid}` : `/td-payroll/employee/salary-detail/${uuid}`
            const {data: response} = await axios.put(baseUrl + url, formData, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            return response?.data;
        } catch (error) {
            set({ error: error?.response?.data });
        } finally {
            set({ loading: false });
        }
    },

    getSalaryDetailEmployee: async (access_token, uuid, isRevise=false) => {
        set({ loading: true, error: null });
        try {
            const url = isRevise ? "/td-payroll/employee/salary-detail-revise/" + uuid : "/td-payroll/employee/salary-detail/" + uuid
            const {data: response} = await axios.get(baseUrl + url, {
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

            // dataGiftCouponsComponent
            const giftCoupons = comps.filter(i => isType(i, 'gift coupon'.toLowerCase()));
            set({ dataGiftCouponsComponent: giftCoupons });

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

            // dataProjectAllowanceComponent
            const projectAllowance = comps.find(i => isType(i, 'project allowance'));
            set({ dataProjectAllowanceComponent: projectAllowance });

            // dataFoodAllowanceComponent
            const foodAllowance = comps.find(i => isType(i, 'food allowance'));
            set({ dataFoodAllowanceComponent: foodAllowance });

            // dataHolidayAllowanceComponent
            const holidayAllowance = comps.find(i => isType(i, 'holiday allowance'));
            set({ dataHolidayAllowanceComponent: holidayAllowance });

            // dataEntertainmentAllowanceComponent
            const entertainmentAllowance = comps.find(i => isType(i, 'entertainment allowance'));
            set({ dataEntertainmentAllowanceComponent: entertainmentAllowance });

            // dataFoodCouponComponent
            const foodCoupon = comps.find(i => isType(i, 'food coupon'));
            set({ dataFoodCouponComponent: foodCoupon });

            // dataResearchAllowanceComponent
            const researchAllowance = comps.find(i => isType(i, 'research allowance'));
            set({ dataResearchAllowanceComponent: researchAllowance });

            // dataBooksAndPeriodicalsAllowanceComponent
            const booksAndPeriodicalsAllowance = comps.find(i => isType(i, 'books and periodicals allowance component'));
            set({ dataBooksAndPeriodicalsAllowanceComponent: booksAndPeriodicalsAllowance });

            // dataFuelAllowanceComponent
            const fuelAllowance = comps.find(i => isType(i, 'fuel allowance'));
            set({ dataFuelAllowanceComponent: fuelAllowance });

            // dataDriverAllowanceComponent
            const driverAllowance = comps.find(i => isType(i, 'driver allowance'));
            set({ dataDriverAllowanceComponent: driverAllowance });

            // dataLeaveTravelAllowanceComponent
            const leaveTravelAllowance = comps.find(i => isType(i, 'leave travel allowance'));
            set({ dataLeaveTravelAllowanceComponent: leaveTravelAllowance });

            // dataVehicleMaintenanceAllowanceComponent
            const vehicleMaintenanceAllowance = comps.find(i => isType(i, 'vehicle maintenance allowance'));
            set({ dataVehicleMaintenanceAllowanceComponent: vehicleMaintenanceAllowance });

            // dataTelephoneAndInternetAllowanceComponent
            const telephoneAndInternetAllowance = comps.find(i => isType(i, 'telephone and internet allowance'));
            set({ dataTelephoneAndInternetAllowanceComponent: telephoneAndInternetAllowance });

            // dataShiftAllowanceComponent
            const shiftAllowance = comps.find(i => isType(i, 'shift allowance'));
            set({ dataShiftAllowanceComponent: shiftAllowance });
            
            const reimbursement = comps.filter(i => isType(i, 'reimbursements'));
            set({ dataReimbursementComponent: orNull(reimbursement) });
        } catch (error) {
            set({ error: error?.response?.data });
        } finally {
            set({ loading: false });
        }
    },

    fetchEmployeePersonalDetail: async (access_token, uuid, type) => {
        set({ loading: true, error: null });
        try {
            let url;
            if(uuid){
                url = `/td-payroll/employee/personal-detail/${uuid}`
            }else if(type === "employee-portal"){
                url = `/td-payroll/employee-portal/personal-detail/${type}`
            }
            const {data: response} = await axios.get(baseUrl + url, {
                headers: {
                    Authorization: `Bearer ${access_token}`
                },
            });
            set({ dataEmployeePersonalDetail: response?.data || null });
        } catch (error) {
            set({ error: error?.response?.data });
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
            set({ error: error?.response?.data });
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
            set({ error: error?.response?.data });
        } finally {
            set({ loading: false });
        }
    },
    
    clearError: () => {
        set({ loading: false, error: null });
    }
}));

export default employeeStoreManagements;