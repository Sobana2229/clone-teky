import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const reportStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    dataAttandancePayroll: null,

    fetchAttandancePayroll: async (access_token, date, type, search) => {
        set({ loading: true, error: null });
        try {
            const body = {
                startDate: date?.startDate,
                endDate: date?.endDate,
                search,
            };
            const { data: attendance } = await axios.post(
                `${baseUrl}/td-payroll/report/${type}`, body, {
                    headers: {
                        Authorization: `Bearer ${access_token}`
                    },
                }
            );
            set({ dataAttandancePayroll: attendance?.data ?? [] });
        } catch (error) {
            set({ error: error?.response?.data?.message });
        } finally {
            set({ loading: false });
        }
    },

    clearError: () => {
        set({ loading: false, error: null });
    }
}));

export default reportStoreManagements;