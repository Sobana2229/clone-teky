import { create } from "zustand";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASEURL;

const zohoStore = create((set, get) => ({
  loading: false,
  error: null,
  dataEmployees: [],

  refreshTokenZoho: async () => {
    console.log("start refresh token", new Date());
    set({ loading: true, error: null });
    try {
      const { data } = await axios.get(baseUrl + "/zoho/refresh-token");
      const token = data.access_token;
      localStorage.setItem("zoho_access_token", token);
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  fetchZohoEmployees: async (access_token) => {
    set({ loading: true, error: null });
    try {
      const {data: response} = await axios.get(baseUrl + "/zoho/employees", {
        headers: { Authorization: `Zoho-oauthtoken ${access_token}` },
      });
      set({ dataEmployees: response ?? [] });
    } catch (error) {
      if(error?.response?.data?.data?.status === 401){
        await get().refreshTokenZoho();
        window.location.reload();
      }
      set({ error: error?.response?.data?.data?.message, dataEmployees: [] });
    } finally {
      set({ loading: false });
    }
  },
}));

export default zohoStore;
