import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const reportStoreManagements = create((set, get) => ({
    loading: false,
    error: null,
    dataAttandancePayroll: null,
    dataAttandanceEmployee: {},

    fetchDataReport: async (access_token, date, type, search, uuid) => {
        set({ loading: true, error: null });
        try {
            const body = {
                startDate: date?.startDate,
                endDate: date?.endDate,
                search,
            };
            const url = uuid ? `/td-payroll/report/${type}/${uuid}` : `/td-payroll/report/${type}`
            const { data: attendance } = await axios.post(
                `${baseUrl}${url}`, body, {
                    headers: {
                        Authorization: `Bearer ${access_token}`
                    },
                }
            );
            switch (type) {
                case "attandance-employe":
                    set({ dataAttandanceEmployee: attendance?.data ?? [] });
                    break;
                case "attandance":
                    set({ dataAttandancePayroll: attendance?.data ?? {} });
                    break;
                default:
                    break;
            }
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