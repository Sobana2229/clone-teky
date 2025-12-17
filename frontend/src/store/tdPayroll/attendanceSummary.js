import { create } from "zustand";
import axios from "axios";

const baseUrl = import.meta.env.VITE_BASEURL;

const attendanceSummaryStore = create((set, get) => ({
    loading: false,
    error: null,
    dataAttendanceSummary: null,
    dataEmployeeDetail: null,

    fetchAttendanceSummary: async (accessToken, date, search) => {
        set({ loading: true, error: null });
        try {
            const body = {
                startDate: date?.startDate,
                endDate: date?.endDate,
                search,
            };
            const { data: response } = await axios.post(
                `${baseUrl}/td-payroll/attendance-summary`,
                body,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );
            set({ dataAttendanceSummary: response?.data ?? null });
            return response?.data;
        } catch (error) {
            set({ error: error?.response?.data });
            return null;
        } finally {
            set({ loading: false });
        }
    },

    fetchEmployeeAttendanceSummaryDetail: async (accessToken, date, employeeUuid) => {
        set({ loading: true, error: null });
        try {
            const body = {
                startDate: date?.startDate,
                endDate: date?.endDate,
            };
            const { data: response } = await axios.post(
                `${baseUrl}/td-payroll/attendance-summary/${employeeUuid}`,
                body,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );
            set({ dataEmployeeDetail: response?.data ?? null });
            return response?.data;
        } catch (error) {
            set({ error: error?.response?.data });
            return null;
        } finally {
            set({ loading: false });
        }
    },

    clearAttendanceSummary: () => {
        set({ dataAttendanceSummary: null, dataEmployeeDetail: null });
    },

    clearError: () => {
        set({ loading: false, error: null });
    },
}));

export default attendanceSummaryStore;
